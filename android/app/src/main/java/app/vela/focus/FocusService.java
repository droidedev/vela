package app.vela.focus;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Rect;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;
import android.os.SystemClock;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

/** Only the foreground app and the user's rules can cause a visible mask. */
public final class FocusService extends AccessibilityService
        implements SharedPreferences.OnSharedPreferenceChangeListener {
    static volatile boolean connected;
    static Runnable onConnectionChanged;
    private static FocusService current;
    private Options opts;
    private Shields shields;
    private HandlerThread reader;
    private Handler worker;
    private final Handler main = new Handler(Looper.getMainLooper());
    private boolean running;
    private volatile int epoch;
    private boolean reading, rescan, scheduled;
    // On app switches Android can announce the new window before publishing
    // its accessibility root. Retry once after the transition, then go idle.
    private final Runnable settled = () -> {
        // A node cached during Android's app-switch animation can still have
        // translated bounds after the surface has stopped moving.
        if (Build.VERSION.SDK_INT>=33) clearCache();
        schedule(0);
    };
    private String expected = "";
    private int windowId = -1;
    private int width, height;

    static void revoke() {
        if (current != null) {
            current.stopWatching();
            current.disableSelf();
        }
    }

    @Override protected void onServiceConnected() {
        super.onServiceConnected();
        if (reader == null) {
            opts = new Options(this);
            shields = new Shields(this);
            reader = new HandlerThread("VelaLocal");
            reader.start();
            worker = new Handler(reader.getLooper());
            opts.prefs.registerOnSharedPreferenceChangeListener(this);
        }
        connected = true;
        current = this;
        configure();
        if(onConnectionChanged!=null)onConnectionChanged.run();
    }

    @Override public void onSharedPreferenceChanged(SharedPreferences prefs, String key) {
        if (connected && current == this) configure();
    }
    private void configure() {
        stopWatching();
        AccessibilityServiceInfo info = getServiceInfo();
        if (info == null) return;
        List<String> packages = new ArrayList<>();
        if (opts.active()) {
            for (Catalog.Site site: Catalog.ALL)
                if (opts.count(site)>0) packages.addAll(Arrays.asList(site.packages));
            BuildTargets.extraPackages(packages);
        }
        running = !packages.isEmpty();
        // An empty package array in the Android API means "all packages".
        info.packageNames = running ? packages.toArray(new String[0]) : new String[]{getPackageName()};
        info.eventTypes = running ? AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED
                | AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED | AccessibilityEvent.TYPE_VIEW_SCROLLED
                | AccessibilityEvent.TYPE_VIEW_SELECTED | AccessibilityEvent.TYPE_WINDOWS_CHANGED : 0;
        setServiceInfo(info);
        if (running) schedule(60);
    }

    @Override public void onAccessibilityEvent(AccessibilityEvent event) {
        if (!running || event == null) return;
        String pkg = value(event.getPackageName());
        if (!BuildTargets.fixture(pkg) && Catalog.byPackage(pkg)==null) return;
        if (!expected.equals(pkg) || (windowId!=-1 && event.getWindowId()>=0 && windowId!=event.getWindowId())) {
            clear();
            expected = pkg;
        }
        if (event.getEventType()==AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            main.removeCallbacks(settled);
            main.postDelayed(settled,480);
        }
        schedule(24);
    }

    private void schedule(long ms) {
        if (!running || scheduled) return;
        if (reading) { rescan=true; return; }
        scheduled = true;
        main.postDelayed(scan, ms);
    }

    private final Runnable scan = () -> {
        scheduled=false;
        if (!running || !opts.active()) { clear(); return; }
        if (reading) { rescan=true; return; }
        int generation=epoch;
        width=getResources().getDisplayMetrics().widthPixels;
        height=getResources().getDisplayMetrics().heightPixels;
        if(Build.VERSION.SDK_INT>=30) {
            Rect bounds=getSystemService(android.view.WindowManager.class).getCurrentWindowMetrics().getBounds();
            width=bounds.width(); height=bounds.height();
        }
        int w=width,h=height;
        reading=true;
        worker.post(()-> {
            Snapshot result=null;
            try { if(generation==epoch) result=collect(generation, w, h); }
            catch (RuntimeException ignored) { /* Remote views may vanish during a frame. */ }
            Snapshot snapshot=result;
            main.post(()->finishScan(snapshot,generation));
        });
    };

    private void finishScan(Snapshot snapshot, int generation) {
        reading=false;
        if (!running) return;
        if (generation==epoch) {
            if (snapshot==null || !opts.active() || !stillForeground(snapshot.window)) {
                clear();
            } else {
                expected=snapshot.pkg; windowId=snapshot.window;
                shields.render(snapshot.site,snapshot.masks,width,height,opts.dark());
                main.removeCallbacks(guard);
                if (shields.visible()) main.postDelayed(guard,110);
            }
        }
        if (rescan) { rescan=false; schedule(72); }
    }
    // Package-filtered events do not announce a switch to an unrelated app.
    // While anything is visible, check the window identity only, never its text.
    private final Runnable guard=new Runnable(){
        @Override public void run(){
            if(!running || !shields.visible())return;
            if(!stillForeground(windowId)) clear();
            else main.postDelayed(this,110);
        }
    };
    private boolean stillForeground(int id) {
        List<AccessibilityWindowInfo> windows=null;
        try {
            windows=getWindows();
            if(windows!=null)for(AccessibilityWindowInfo win:windows){
                if(win.isActive())return id==win.getId() && win.getType()==AccessibilityWindowInfo.TYPE_APPLICATION
                        && !win.isInPictureInPictureMode();
            }
            return false;
        } catch(RuntimeException ignored) {return false;}
        finally {
            if(Build.VERSION.SDK_INT<33 && windows!=null)for(AccessibilityWindowInfo win:windows)win.recycle();
        }
    }
    private static final class Snapshot {
        final String pkg;
        final Catalog.Site site;
        final int window;
        final List<Rules.Mask> masks;
        Snapshot(String pkg, Catalog.Site site,int window,List<Rules.Mask> masks){
            this.pkg=pkg; this.site=site; this.window=window; this.masks=masks;
        }
    }
    private Snapshot collect(int generation,int w,int h) {
        AccessibilityNodeInfo root=getRootInActiveWindow();
        if(root==null)return null;
        try {
            String pkg=value(root.getPackageName());
            boolean fixture=BuildTargets.fixture(pkg);
            Catalog.Site site=Catalog.byPackage(pkg);
            if(!opts.active() || (!fixture && (site==null || opts.count(site)==0))) return null;
            AccessibilityWindowInfo win=root.getWindow();
            if(win!=null){
                try {
                    if(win.getType()!=AccessibilityWindowInfo.TYPE_APPLICATION || !win.isActive()
                            || win.isInPictureInPictureMode()) return null;
                    if(Build.VERSION.SDK_INT>=30 && win.getDisplayId()!=0)return null;
                } finally { if(Build.VERSION.SDK_INT<33)win.recycle(); }
            }
            List<Rules.Node> nodes=new ArrayList<>();
            // An incomplete screen may be missing a protective dialog or navigation control.
            if(!walk(root,-1,0,nodes,generation,SystemClock.uptimeMillis()+500,pkg))return null;
            if(generation!=epoch || !opts.active())return null;
            if(fixture){
                for(Rules.Node n:nodes)if(n.id.equals("fixture_site"))site=Catalog.byKey(n.label);
            }
            if(site==null || !opts.enabled(site))return null;
            Set<String> selected=opts.selected(site);
            return new Snapshot(pkg,site,root.getWindowId(),Rules.detect(site.key,selected,nodes,w,h));
        } finally { release(root); }
    }
    private static String value(CharSequence seq) {return seq==null?"":seq.toString();}
    private static void release(AccessibilityNodeInfo n) {
        if(n!=null && Build.VERSION.SDK_INT<33)n.recycle();
    }
    private boolean walk(AccessibilityNodeInfo n,int parent,int depth,List<Rules.Node> nodes,
                      int generation,long deadline,String pkg) {
        if(depth>44 || nodes.size()>=520 || generation!=epoch || SystemClock.uptimeMillis()>=deadline)return false;
        if(n.isPassword())return !n.isVisibleToUser();
        if(n.getPackageName()!=null && !pkg.contentEquals(n.getPackageName()))return true;
        Rect b=new Rect();
        n.getBoundsInScreen(b);
        boolean visible=n.isVisibleToUser()&&!b.isEmpty();
        String id=n.isEditable() && n.isFocused()?"vela_active_search":n.getViewIdResourceName();
        boolean skip=n.isEditable()||Rules.skipContent(id);
        String label="";
        if(visible && !skip) {
            label=Rules.shortLabel(n.getContentDescription());
            if(label.isEmpty())label=Rules.shortLabel(n.getText());
        }
        int self=nodes.size();
        if(!visible)b.setEmpty();
        String role=Build.VERSION.SDK_INT>=28 && n.isHeading()?"android.widget.Heading":value(n.getClassName());
        nodes.add(new Rules.Node(parent,visible?id:null,label,role,
                n.isSelected() || (n.isCheckable()&&n.isChecked()),n.isClickable(),n.isScrollable(),
                b.left,b.top,b.right,b.bottom));
        if(skip)return true;
        for(int i=0;i<n.getChildCount();i++){
            if(SystemClock.uptimeMillis()>=deadline || generation!=epoch)return false;
            AccessibilityNodeInfo child=n.getChild(i);
            if(child==null)continue;
            try {if(!walk(child,self,depth+1,nodes,generation,deadline,pkg))return false;}
            finally {release(child);}
        }
        return true;
    }

    void backFromMask() {
        if(running && stillForeground(windowId))performGlobalAction(GLOBAL_ACTION_BACK);
    }
    private void clear() {
        epoch++;
        main.removeCallbacks(guard);
        if(shields!=null)shields.clear();
        expected=""; windowId=-1;
    }
    private void stopWatching(){
        running=false; rescan=false; scheduled=false;
        main.removeCallbacks(scan);
        main.removeCallbacks(settled);
        clear();
    }
    @Override public void onConfigurationChanged(Configuration config){
        super.onConfigurationChanged(config);
        if(running) { clear(); schedule(180); }
    }
    @Override public void onInterrupt() {clear();}
    private void shutdown(){
        if(current==this) {
            connected=false; current=null;
            if(onConnectionChanged!=null)onConnectionChanged.run();
        }
        stopWatching();
        if(opts!=null)opts.prefs.unregisterOnSharedPreferenceChangeListener(this);
        if(reader!=null){reader.quitSafely(); reader=null;}
    }
    @Override public boolean onUnbind(Intent intent){shutdown();return super.onUnbind(intent);}
    @Override public void onDestroy(){shutdown();super.onDestroy();}
}
