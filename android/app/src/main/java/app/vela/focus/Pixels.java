package app.vela.focus;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.view.Gravity;
import android.view.View;
import android.view.accessibility.AccessibilityNodeInfo;
import android.widget.Checkable;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/** VELA's integer grid at Android density. Only photographs of the scenery are bitmaps. */
final class Pixels {
    final Context ctx;
    final boolean night;
    final int paper, panel, ink, soft, line, sea, tint, ok, pressed, inverse, track;
    final Typeface pixel, mono, normal, bold;
    final float density;

    Pixels(Context ctx,boolean night){
        this.ctx=ctx;this.night=night;
        density=ctx.getResources().getDisplayMetrics().density;
        paper=night?0xff0f1b2c:0xfff5f9fc;
        panel=night?0xff192940:0xffffffff;
        ink=night?0xfff0f7ff:0xff103951;
        soft=night?0xffb3c9df:0xff48647a;
        line=night?0xff31455d:0xffd5e5ee;
        sea=night?0xffa3ceff:0xff16668f;
        tint=night?0xff203a57:0xffe3f2fc;
        ok=night?0xff86e0c3:0xff146953;
        pressed=night?0x3385bbff:0x1d226191;
        inverse=night?0xff1d4568:0xff113952;
        track=night?0xff455f7b:0xff8daabd;
        pixel=weight(R.font.pixel,700); mono=weight(R.font.mono,400);
        normal=weight(R.font.dm,500); bold=weight(R.font.dm,720);
    }
    private Typeface weight(int font,int weight){
        Typeface tf=ctx.getResources().getFont(font);
        return Build.VERSION.SDK_INT>=28 ? Typeface.create(tf, weight, false)
            : Typeface.create(tf, weight>600?Typeface.BOLD:Typeface.NORMAL);
    }
    int dp(float d){return Math.round(d*density);}
    TextView text(String value,Typeface face,float size,int color){
        TextView t=new TextView(ctx);
        t.setText(value);t.setTextColor(color);t.setTextSize(size);t.setTypeface(face);
        t.setIncludeFontPadding(false);t.setLineSpacing(0,1.08f);
        t.setGravity(Gravity.CENTER_VERTICAL);t.setTextAlignment(View.TEXT_ALIGNMENT_VIEW_START);
        return t;
    }
    LinearLayout group(boolean vertical){
        LinearLayout l=new LinearLayout(ctx);
        l.setOrientation(vertical?LinearLayout.VERTICAL:LinearLayout.HORIZONTAL);
        l.setGravity(vertical?Gravity.START:Gravity.CENTER_VERTICAL);
        return l;
    }
    ImageView picture(int resource){
        ImageView v=new ImageView(ctx);
        v.setImageResource(resource);
        Drawable d=v.getDrawable().mutate();
        if(d instanceof BitmapDrawable)((BitmapDrawable)d).setFilterBitmap(false);
        v.setScaleType(ImageView.ScaleType.FIT_XY);
        v.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        return v;
    }
    Drawable tile(int fill,int border,int shadow) {
        return new Tile(dp(3),dp(1),fill,border,shadow);
    }
    void action(View v, Runnable click){
        v.setClickable(true);v.setFocusable(true);
        v.setForeground(new RippleDrawable(ColorStateList.valueOf(pressed),null,new android.graphics.drawable.ColorDrawable(Color.WHITE)));
        v.setOnClickListener(view->click.run());
    }
    TextView button(String title,boolean strong,Runnable click) {
        TextView btn=new TextView(ctx){
            @Override public CharSequence getAccessibilityClassName(){return "android.widget.Button";}
        };
        btn.setText(title);btn.setTextSize(15);btn.setTypeface(bold);btn.setGravity(Gravity.CENTER);
        btn.setTextColor(strong?Color.WHITE:ink);btn.setMinHeight(dp(54));
        btn.setPadding(dp(13),dp(11),dp(13),dp(14));
        int edge=strong?0xff082940:line;
        btn.setBackground(tile(strong?inverse:panel,edge,edge));
        action(btn,click);return btn;
    }
    static void cut(Path path,float x,float y,float right,float bottom,float d){
        path.reset();
        path.moveTo(x+2*d,y);path.lineTo(right-2*d,y);
        path.rLineTo(0,d);path.rLineTo(d,0);path.rLineTo(0,d);path.rLineTo(d,0);
        path.lineTo(right,bottom-2*d);path.rLineTo(-d,0);path.rLineTo(0,d);path.rLineTo(-d,0);path.rLineTo(0,d);
        path.lineTo(x+2*d,bottom);path.rLineTo(0,-d);path.rLineTo(-d,0);path.rLineTo(0,-d);path.rLineTo(-d,0);
        path.lineTo(x,y+2*d);path.rLineTo(d,0);path.rLineTo(0,-d);path.rLineTo(d,0);path.close();
    }
    static final class Tile extends Drawable {
        final Path path=new Path();
        final Paint paint=new Paint();
        final int d,stroke,fill,edge,shadow;
        Tile(int d,int stroke,int fill,int edge,int shadow){
            this.d=d;this.stroke=stroke;this.fill=fill;this.edge=edge;this.shadow=shadow;
        }
        @Override public void draw(Canvas canvas){
            Rect b=getBounds();
            if(shadow!=0){cut(path,b.left,b.top,b.right,b.bottom,d);paint.setColor(shadow);canvas.drawPath(path,paint);}
            int end=shadow==0?b.bottom:b.bottom-d;
            if(edge!=0){cut(path,b.left,b.top,b.right,end,d);paint.setColor(edge);canvas.drawPath(path,paint);}
            int s=edge==0?0:stroke;
            cut(path,b.left+s,b.top+s,b.right-s,end-s,d);
            paint.setColor(fill);canvas.drawPath(path,paint);
        }
        @Override public void setAlpha(int a){paint.setAlpha(a);}
        @Override public void setColorFilter(ColorFilter f){paint.setColorFilter(f);}
        @Override public int getOpacity(){return PixelFormat.TRANSLUCENT;}
    }
    final class Toggle extends View implements Checkable {
        private boolean on;
        final Path shape=new Path();
        final Paint paint=new Paint();
        Toggle(String label, boolean on,Runnable click){
            super(ctx);this.on=on;setContentDescription(label);
            setMinimumHeight(dp(48));setMinimumWidth(dp(54));action(this,click);
        }
        @Override public boolean isChecked(){return on;}
        @Override public void setChecked(boolean value){on=value;invalidate();}
        @Override public void toggle(){setChecked(!on);}
        @Override public CharSequence getAccessibilityClassName(){return "android.widget.Switch";}
        @Override public void onInitializeAccessibilityNodeInfo(AccessibilityNodeInfo info){
            super.onInitializeAccessibilityNodeInfo(info);info.setCheckable(true);info.setChecked(on);
        }
        @Override protected void onDraw(Canvas canvas){
            int x=(getWidth()-dp(44))/2,y=(getHeight()-dp(25))/2;
            cut(shape,x,y,x+dp(44),y+dp(25),dp(3));
            paint.setColor(on?(night?0xff5883d7:0xff247ca6):track);
            canvas.drawPath(shape,paint);
            paint.setColor(Color.WHITE);
            int k=x+dp(on?23:4);
            canvas.drawRect(k,y+dp(4),k+dp(17),y+dp(21),paint);
        }
    }

    static final String MOON="..####../.##...../##....../##....../##....#./.##..##./..####../........";
    static final String SUN="...##.../.#....#./...##.../#.####.#/#.####.#/...##.../.#....#./...##...";
    static final String SETTINGS="...###.../.#.###.#./.#######./###...###/###.#.###/###...###/.#######./.#.###.#./...###...";
    static final String NEXT="..#..../..##.../...##../....##./...##../..##.../..#....";
    static final String BACK="...#...../..##...../.##....../##......./#########/##......./.##....../..##...../...#.....";
    static final String CHECK=".......##/......##./.....##../....##.../##.##..../.###...../..#......";
    static final String LOCK="..####../.##..##./.##..##./########/###..###/###..###/########/########";
    static final String INFO="...##.../......../..###.../...##.../...##.../...##.../..####../........";
    static final String EYE="...###.../.##...##./##..#..##/#..###..#/##..#..##/.##...##./...###...";
    View glyph(String lines,int size,int color) {
        final String[] rows=lines.split("/");
        return new View(ctx) {
            private final Paint brush=new Paint();
            @Override protected void onDraw(Canvas canvas){
                int z=Math.max(1,Math.round((float)dp(size)/rows[0].length()));
                int x=(getWidth()-rows[0].length()*z)/2,y=(getHeight()-rows.length*z)/2;
                brush.setColor(color);
                for(int i=0;i<rows.length;i++)for(int j=0;j<rows[i].length();j++){
                    if(rows[i].charAt(j)=='#')canvas.drawRect(x+j*z,y+i*z,x+(j+1)*z,y+(i+1)*z,brush);
                }
            }
        };
    }
}
