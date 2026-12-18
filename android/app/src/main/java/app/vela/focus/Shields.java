package app.vela.focus;

import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.os.Build;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Windows cover only explicitly filtered rectangles. No invisible touch layer,
 * no input injection, no permission to draw over arbitrary applications.
 */
final class Shields {
    private final FocusService service;
    private final WindowManager wm;
    private final Map<String,View> shown=new LinkedHashMap<>();
    private Pixels p;

    Shields(FocusService context) {
        service=context;
        wm=service.getSystemService(WindowManager.class);
    }
    boolean visible(){return !shown.isEmpty();}
    private void remove(String key){
        View v=shown.remove(key);
        if(v!=null)try {wm.removeViewImmediate(v);}catch(IllegalArgumentException ignored){}
    }
    void clear(){
        for(String key:new ArrayList<>(shown.keySet()))remove(key);
    }
    private Rect safeFrame(int w,int h){
        Rect clip=new Rect(0,0,w,h);
        if(Build.VERSION.SDK_INT>=30){
            WindowInsets insets=wm.getCurrentWindowMetrics().getWindowInsets();
            Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            clip.set(bars.left,bars.top,w-bars.right,h-bars.bottom);
        } else {
            // Reserve system bars on legacy devices with display-metric heights excluding navigation.
            clip.top=p.dp(24);
        }
        return clip;
    }
    // AccessibilityNodeInfo bounds are in physical screen coordinates even in RTL.
    @android.annotation.SuppressLint("RtlHardcoded")
    void render(Catalog.Site site,List<Rules.Mask> masks,int w,int h,boolean night){
        if(masks.isEmpty()){clear();return;}
        if(p==null || night!=p.night){clear();p=new Pixels(service,night);}
        Rect clip=safeFrame(w,h);
        Map<String,Rect> wanted=new LinkedHashMap<>();
        for(Rules.Mask m:masks) {
            Rect r=new Rect(m.left,m.top,m.right,m.bottom);
            if(!r.intersect(clip) || r.width()<p.dp(10) || r.height()<p.dp(8))continue;
            boolean covered=false;
            for(Rect prev:wanted.values())if(prev.contains(r)){covered=true;break;}
            if(covered)continue;
            String id=site.key+"/"+m.key+"/"+r.flattenToString();
            wanted.put(id,r);
            if(wanted.size()>=12)break;
        }
        for(String id:new ArrayList<>(shown.keySet()))if(!wanted.containsKey(id))remove(id);
        for(Map.Entry<String,Rect> item:wanted.entrySet()){
            String id=item.getKey();
            if(shown.containsKey(id))continue;
            Rect r=item.getValue();
            String key=id.split("/")[1];
            View shield=create(site,key,r);
            WindowManager.LayoutParams lp = new WindowManager.LayoutParams(r.width(),r.height(),
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                PixelFormat.OPAQUE);
            if (Build.VERSION.SDK_INT>=30) {
                lp.setFitInsetsTypes(0);
                lp.layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
            }
            lp.gravity=Gravity.TOP|Gravity.LEFT;
            lp.x=r.left;lp.y=r.top;
            lp.setTitle("VELA · "+site.label(key));
            try {
                wm.addView(shield,lp);shown.put(id,shield);
            } catch (WindowManager.BadTokenException | WindowManager.InvalidDisplayException ignored){
                clear();return;
            }
        }
    }

    private View create(Catalog.Site site,String key,Rect bounds) {
        LinearLayout root=p.group(true);
        root.setGravity(Gravity.CENTER);root.setBackgroundColor(p.paper);
        String label=site.label(key);
        String description="VELA · Filtro ativo · "+label;
        root.setContentDescription(description);
        root.setClickable(true);
        boolean large=bounds.height()>=p.dp(250) && bounds.width()>=p.dp(225);
        if(large){
            int w=Math.min(bounds.width()-p.dp(40),p.dp(249));
            View scene=p.picture(p.night?R.drawable.focus_night:R.drawable.focus_day);
            scene.setOutlineProvider(new android.view.ViewOutlineProvider(){
                @Override public void getOutline(View v,android.graphics.Outline o) {
                    o.setRoundRect(0,0,v.getWidth(),v.getHeight(),p.dp(5));
                }
            });
            scene.setClipToOutline(true);
            if(bounds.height()>p.dp(260*service.getResources().getConfiguration().fontScale))
                root.addView(scene,w,w*58/182);
            TextView title=p.text("Modo Foco",p.pixel,23,p.ink);
            title.setTextAlignment(View.TEXT_ALIGNMENT_CENTER);
            title.setPadding(0,p.dp(14),0,p.dp(4));root.addView(title);
            TextView msg=p.text(site.title+"  ·  "+label,p.normal,14,p.soft);
            msg.setTextAlignment(View.TEXT_ALIGNMENT_CENTER);
            msg.setGravity(Gravity.CENTER);msg.setPadding(p.dp(5),0,p.dp(5),p.dp(14));root.addView(msg);
            LinearLayout actions=p.group(false);
            actions.setGravity(Gravity.CENTER);
            actions.addView(p.button("Voltar",true,service::backFromMask));
            actions.addView(new View(service),p.dp(8),1);
            actions.addView(p.button("Ajustar",false,()->{
                Intent intent=new Intent(service,MainActivity.class).putExtra("site",site.key)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
                service.startActivity(intent);
            }));
            root.addView(actions,LinearLayout.LayoutParams.WRAP_CONTENT,LinearLayout.LayoutParams.WRAP_CONTENT);
        }else{
            root.setBackgroundColor(p.tint);
            int size=Math.min(Math.min(bounds.height(),bounds.width()),p.dp(22));
            if(size>=p.dp(14))root.addView(p.glyph(Pixels.LOCK,Math.min(16,(int)(size/p.density)),p.sea),size,size);
            if(bounds.width()>=p.dp(140)&&bounds.height()>=p.dp(58)){
                TextView caption=p.text("VELA · "+label,p.bold,13,p.sea);
                caption.setTextAlignment(View.TEXT_ALIGNMENT_CENTER);
                caption.setSingleLine(true);root.addView(caption);
            }
            root.setOnClickListener(v->Toast.makeText(service,description,Toast.LENGTH_SHORT).show());
        }
        return root;
    }
}
