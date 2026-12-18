package app.vela.focus;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Path;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

import static android.view.ViewGroup.LayoutParams.MATCH_PARENT;
import static android.view.ViewGroup.LayoutParams.WRAP_CONTENT;

public final class MainActivity extends Activity {
    private static final String EMAIL="droidedev@gmail.com";
    private Options opts;
    private Pixels p;
    private LinearLayout body;
    private ScrollView scroll;
    private String screen="home", parent="home";
    private boolean wasConnected, opening;
    private int homePosition;
    private final Runnable syncService=()->{
        if(!isFinishing() && wasConnected!=FocusService.connected) render(true);
    };
    private int dp(float d){return p.dp(d);}
    private static LinearLayout.LayoutParams fill(){
        return new LinearLayout.LayoutParams(MATCH_PARENT,WRAP_CONTENT);
    }
    private static LinearLayout.LayoutParams stretch(){
        return new LinearLayout.LayoutParams(0,WRAP_CONTENT,1);
    }
    private LinearLayout.LayoutParams box(int w,int h){
        return new LinearLayout.LayoutParams(dp(w),dp(h));
    }
    private void gap(int height){body.addView(new View(this),MATCH_PARENT,dp(height));}
    private void info(String text){body.addView(p.text(text,p.normal,15,p.soft),fill());}
    private void title(String text){
        TextView t=p.text(text,p.pixel,27,p.ink);
        if(Build.VERSION.SDK_INT>=28)t.setAccessibilityHeading(true);
        body.addView(t,fill());gap(10);
    }
    private void heading(String text){
        TextView t=p.text(text,p.pixel,20,p.ink);
        if(Build.VERSION.SDK_INT>=28)t.setAccessibilityHeading(true);
        body.addView(t,fill());gap(9);
    }
    private boolean largeText(){return getResources().getConfiguration().fontScale>1.19f;}
    private String count(int n){return n+(n==1?" filtro":" filtros");}
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        opts=new Options(this);
        if (state!=null){
            screen=state.getString("screen","home");parent=state.getString("parent","home");
            homePosition=state.getInt("home");opening=state.getBoolean("opening");
        } else readIntent(getIntent());
        if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::back);
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        else getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        getWindow().setStatusBarColor(Color.TRANSPARENT);getWindow().setNavigationBarColor(Color.TRANSPARENT);
        render(false);
        if(state!=null){
            int y=state.getInt("position");
            scroll.post(()->scroll.scrollTo(0,y));
        }
    }
    @Override protected void onSaveInstanceState(Bundle state){
        state.putString("screen",screen);state.putString("parent",parent);state.putBoolean("opening",opening);
        state.putInt("position",scroll.getScrollY());state.putInt("home",homePosition);
        super.onSaveInstanceState(state);
    }
    private void readIntent(Intent intent){
        String key=intent.getStringExtra("site");
        if(Catalog.byKey(key)!=null)screen=key;
    }
    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);setIntent(intent);readIntent(intent);render(false);
    }
    @Override protected void onResume(){
        super.onResume();
        FocusService.onConnectionChanged=syncService;
        if(opening){
            opening=false;screen="home";parent="home";render(false);
        } else if(wasConnected!=FocusService.connected||opts.dark()!=p.night)render(true);
    }
    @Override protected void onPause(){
        if(FocusService.onConnectionChanged==syncService)FocusService.onConnectionChanged=null;
        super.onPause();
    }
    // API 26–32 still require the Activity callback. API 33+ registers the dispatcher in onCreate.
    @android.annotation.SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed(){back();}
    private void back(){
        if(screen.equals("home")){finish();return;}
        if(screen.startsWith("license.")){go("licenses");return;}
        if(screen.equals("licenses")){go("settings");return;}
        if(screen.equals("privacy")||screen.equals("access")||screen.equals("help")){
            String target=parent;parent="home";go(target);return;
        }
        go("home");
    }
    private void go(String target) {
        if(screen.equals("home"))homePosition=scroll.getScrollY();
        if(target.equals("access") || target.equals("privacy") || target.equals("help"))parent=screen;
        screen=target;
        render(false);
        if(target.equals("home"))scroll.post(()->scroll.scrollTo(0,homePosition));
        if(Build.VERSION.SDK_INT>=28)scroll.setAccessibilityPaneTitle(pageTitle());
    }
    private String pageTitle() {
        Catalog.Site app=Catalog.byKey(screen);
        if(app!=null)return app.title;
        switch(screen){
            case "settings": return "Ajustes";
            case "privacy": return "Privacidade";
            case "access": return "Ativar VELA";
            case "help": return "Como funciona";
            case "home": return "VELA";
            default: return "Licenças";
        }
    }
    private void render(boolean keep){
        int y=keep && scroll!=null?scroll.getScrollY():0;
        p=new Pixels(this,opts.dark());
        wasConnected=FocusService.connected;
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(p.paper);
        root.setOnApplyWindowInsetsListener((view,insets)->{
            if(Build.VERSION.SDK_INT>=30){
                Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                view.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            }else{
                view.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        if(Build.VERSION.SDK_INT>=30){
            int light=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            WindowInsetsController c=getWindow().getDecorView().getWindowInsetsController();
            if(c!=null)c.setSystemBarsAppearance(p.night?0:light,light);
        }else{
            View decor=getWindow().getDecorView();
            int light=View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            decor.setSystemUiVisibility((decor.getSystemUiVisibility()&~light)|(p.night?0:light));
        }
        scroll=new ScrollView(this);
        scroll.setVerticalScrollBarEnabled(false);
        scroll.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        FrameLayout.LayoutParams holder=new FrameLayout.LayoutParams(
            getResources().getConfiguration().screenWidthDp>=600?dp(560):MATCH_PARENT,MATCH_PARENT,Gravity.CENTER_HORIZONTAL);
        root.addView(scroll,holder);
        body=p.group(true);
        int gutter=dp(getResources().getConfiguration().screenWidthDp<360?14:20);
        body.setPadding(gutter,dp(9),gutter,dp(23));
        scroll.addView(body,new ScrollView.LayoutParams(MATCH_PARENT,WRAP_CONTENT));
        header();
        Catalog.Site app=Catalog.byKey(screen);
        if(app!=null)detail(app);
        else switch(screen) {
            case "home": home();break;
            case "settings": settings();break;
            case "access": access();break;
            case "privacy": privacy();break;
            case "help": help();break;
            default: licenses();
        }
        setContentView(root);
        root.requestApplyInsets();
        if(y>0)scroll.post(()->scroll.scrollTo(0,y));
    }
    private void icon(LinearLayout row,String glyph,String label,Runnable click){
        View view=p.glyph(glyph,21,p.ink);
        view.setContentDescription(label);
        p.action(view,click);row.addView(view,box(48,48));
    }
    private void header(){
        LinearLayout row=p.group(false);
        if(screen.equals("home")){
            View logo=p.picture(p.night?R.drawable.wordmark_dark:R.drawable.wordmark);
            logo.setContentDescription("VELA");logo.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);
            row.addView(logo,box(108,28));
            row.addView(new View(this),stretch());
            icon(row,p.night?Pixels.SUN:Pixels.MOON,p.night?"Tema claro":"Tema escuro",this::theme);
            icon(row,Pixels.SETTINGS,"Ajustes",()->go("settings"));
        }else{
            icon(row,Pixels.BACK,"Voltar",this::back);
            TextView t=p.text(pageTitle(),p.pixel,21,p.ink);row.addView(t,stretch());
            row.addView(p.picture(p.night?R.drawable.wordmark_dark:R.drawable.wordmark),box(62,16));
        }
        body.addView(row,fill());gap(13);
    }
    private void theme(){opts.dark(!p.night);render(true);}

    private LinearLayout panel() {
        LinearLayout l=p.group(true);
        l.setBackground(p.tile(p.panel,p.line,p.line));
        l.setPadding(dp(1),dp(1),dp(1),dp(4));body.addView(l,fill());return l;
    }
    private void divider(LinearLayout parent,int inset){
        View v=new View(this);v.setBackgroundColor(p.line);
        LinearLayout.LayoutParams s=new LinearLayout.LayoutParams(MATCH_PARENT,Math.max(1,dp(.65f)));
        s.leftMargin=dp(inset);s.rightMargin=dp(12);parent.addView(v,s);
    }
    private void row(LinearLayout container, String label,String caption,Runnable click){
        LinearLayout row=p.group(false);
        row.setMinimumHeight(dp(60));row.setPadding(dp(15),dp(13),dp(13),dp(13));
        LinearLayout words=p.group(true);
        words.addView(p.text(label,p.bold,16,p.ink),fill());
        if(caption!=null){
            TextView sub=p.text(caption,p.normal,13,p.soft);sub.setPadding(0,dp(5),dp(9),0);words.addView(sub,fill());
        }
        row.addView(words,stretch());row.addView(p.glyph(Pixels.NEXT,15,p.soft),box(20,22));
        p.action(row,click);container.addView(row,fill());
    }
    private void toggleRow(LinearLayout container,String label,String detail,boolean checked,Runnable click){
        LinearLayout row=p.group(false);
        row.setPadding(dp(15),dp(10),dp(9),dp(10));row.setMinimumHeight(dp(66));
        LinearLayout words=p.group(true);
        words.addView(p.text(label,p.bold,16,p.ink),fill());
        if(detail!=null) {
            TextView sub=p.text(detail,p.normal,14,p.soft);sub.setPadding(0,dp(4),dp(9),0);words.addView(sub,fill());
        }
        row.addView(words,stretch());
        row.addView(p.new Toggle(label,checked,click),box(54,48));
        p.action(row,click);container.addView(row,fill());
    }
    private void toggleFocus() {
        if(!opts.consent() || !FocusService.connected){go("access");return;}
        opts.focus(!opts.focus());render(true);
    }
    private void banner(){
        FrameLayout banner=new FrameLayout(this){
            final Path path=new Path();
            @Override protected void dispatchDraw(Canvas canvas){
                int save=canvas.save();Pixels.cut(path,0,0,getWidth(),getHeight(),dp(4));canvas.clipPath(path);
                super.dispatchDraw(canvas);canvas.restoreToCount(save);
            }
            @Override protected void onMeasure(int ws,int hs){
                int w=MeasureSpec.getSize(ws);
                super.onMeasure(ws,MeasureSpec.makeMeasureSpec(Math.max(dp(118),w*58/182),MeasureSpec.EXACTLY));
            }
        };
        banner.addView(p.picture(p.night?R.drawable.focus_night:R.drawable.focus_day),MATCH_PARENT,MATCH_PARENT);
        boolean active=opts.active() && wasConnected;
        LinearLayout words=p.group(true);
        words.setPadding(dp(15),dp(4),0,0);
        LinearLayout line=p.group(false);
        TextView title=p.text("Modo Foco",p.pixel,22,p.ink);
        title.setAutoSizeTextTypeUniformWithConfiguration(12,23,1,android.util.TypedValue.COMPLEX_UNIT_DIP);
        title.setSingleLine(true);line.addView(title,box(114,39));
        line.addView(p.new Toggle("Modo Foco",active,this::toggleFocus),box(52,48));
        words.addView(line);
        String msg=opts.count()==0?"Nenhum filtro":!active?(opts.consent() && wasConnected?"Filtros em pausa":count(opts.count())+(opts.count()==1?" pronto":" prontos")):
                count(opts.count())+" em "+opts.appCount()+(opts.appCount()==1?" app":" apps");
        TextView status=p.text(msg,p.mono,12,p.ink);
        status.setAutoSizeTextTypeUniformWithConfiguration(9,13,1,android.util.TypedValue.COMPLEX_UNIT_DIP);
        status.setSingleLine(true);
        words.addView(status,box(162,18));
        banner.addView(words,WRAP_CONTENT,WRAP_CONTENT);
        p.action(banner,this::toggleFocus);
        body.addView(banner,fill());
    }
    private void home(){
        banner();gap(16);
        if(!wasConnected||!opts.consent()){
            LinearLayout status=p.group(false);
            status.setBackground(p.tile(p.tint,0,0));status.setPadding(dp(14),dp(12),dp(12),dp(12));
            LinearLayout words=p.group(true);
            words.addView(p.text("Ativar o bloqueio",p.bold,16,p.ink),fill());
            TextView hint=p.text("Configure o acesso no Android",p.normal,13,p.soft);
            hint.setPadding(0,dp(2),dp(5),0);words.addView(hint,fill());
            status.addView(words,stretch());status.addView(p.glyph(Pixels.NEXT,16,p.sea),box(24,22));
            p.action(status,()->go("access"));body.addView(status,fill());gap(16);
        }
        LinearLayout appsHeader=p.group(false);
        appsHeader.addView(p.text("Aplicativos",p.pixel,21,p.ink),stretch());
        if(!largeText())appsHeader.addView(p.text(opts.appCount()+" de 6",p.mono,12,p.soft));
        body.addView(appsHeader,fill());gap(10);
        LinearLayout list=panel();
        for(Catalog.Site app:Catalog.ALL){
            if(list.getChildCount()>0)divider(list,57);
            LinearLayout row=p.group(false);row.setPadding(0,0,dp(9),0);
            LinearLayout nav=p.group(false);nav.setMinimumHeight(dp(64));
            nav.setPadding(dp(14),dp(9),dp(7),dp(9));
            nav.addView(p.picture(app.icon),box(28,28));nav.addView(new View(this),box(13,1));
            LinearLayout name=p.group(true);
            name.addView(p.text(app.title,p.bold,16,p.ink),fill());
            int n=opts.count(app);
            TextView subtitle=p.text(n==0?"Desativado":count(n),p.normal,13,n==0?p.soft:p.sea);
            subtitle.setPadding(0,dp(2),0,0);
            name.addView(subtitle,fill());
            nav.addView(name,stretch());nav.addView(p.glyph(Pixels.NEXT,14,p.soft),box(21,24));
            p.action(nav,()->go(app.key));
            row.addView(nav,stretch());
            row.addView(p.new Toggle("Filtros do "+app.title,opts.enabled(app),
                ()->{opts.enable(app,!opts.enabled(app));render(true);}),box(54,48));
            list.addView(row,fill());
        }
        gap(9);
        LinearLayout links=p.group(false);
        TextView help=p.text("Como funciona",p.bold,14,p.sea);
        help.setMinHeight(dp(48));p.action(help,()->go("help"));links.addView(help,stretch());
        if(!largeText()){
            links.addView(p.glyph(Pixels.CHECK,14,p.ok),box(23,21));
            links.addView(p.text("Salvo no aparelho",p.mono,11,p.soft));
        }
        body.addView(links,fill());
    }
    private void detail(Catalog.Site app){
        LinearLayout row=p.group(false);
        row.setBackground(p.tile(p.tint,0,0));row.setPadding(dp(15),dp(13),dp(9),dp(13));
        row.addView(p.picture(app.icon),box(38,38));row.addView(new View(this),box(13,1));
        LinearLayout text=p.group(true);
        text.addView(p.text("Filtrar "+app.title,p.bold,17,p.ink),fill());
        int n=opts.count(app);
        text.addView(p.text(n==0?"Desativado":count(n)+(n==1?" selecionado":" selecionados"),p.normal,14,p.soft),fill());
        row.addView(text,stretch());
        Runnable flip=()->{opts.enable(app,!opts.enabled(app));render(true);};
        row.addView(p.new Toggle("Filtrar "+app.title,opts.enabled(app),flip),box(54,48));
        p.action(row,flip);body.addView(row,fill());
        gap(22);
        LinearLayout header=p.group(false);
        header.addView(p.text("O que ocultar",p.pixel,20,p.ink),stretch());
        boolean full=n==app.filters.length;
        TextView all=p.text(full?"Limpar":"Marcar tudo",p.bold,14,p.sea);
        all.setMinHeight(dp(48));p.action(all,()->{opts.selectAll(app,!full);render(true);});header.addView(all);
        body.addView(header,fill());
        LinearLayout filters=panel();
        for(Catalog.Filter f:app.filters){
            if(filters.getChildCount()>0)divider(filters,16);
            boolean on=opts.enabled(app)&&opts.selected(app,f);
            toggleRow(filters,f.title,f.detail,on,()->{opts.set(app,f,!on);render(true);});
        }
        gap(20);
        LinearLayout keep=p.group(false);
        keep.addView(p.glyph(Pixels.CHECK,16,p.ok),box(31,28));
        keep.addView(p.text(app.keep,p.normal,14,p.soft),stretch());
        body.addView(keep,fill());gap(20);
        if(!opts.consent()||!wasConnected)body.addView(p.button("Ativar o bloqueio",true,()->go("access")),fill());
        else if(!opts.focus())body.addView(p.button("Retomar Modo Foco",true,this::toggleFocus),fill());
        else body.addView(p.button("Concluir",true,this::back),fill());
    }
    private void paragraph(String label,String content){
        TextView t=p.text(label,p.bold,17,p.ink);
        body.addView(t,fill());gap(6);info(content);gap(21);
    }
    private void access(){
        title("Acesso à tela");
        info("A VELA usa o Serviço de Acessibilidade do Android para cobrir as distrações que você escolher.");
        gap(20);
        paragraph("O que a VELA acessa",
            "Nos apps selecionados, a VELA lê a estrutura da tela, posições, rótulos e textos curtos. Eles podem conter dados pessoais. A VELA ignora senhas e campos de edição.");
        paragraph("Como funciona o bloqueio",
            "A VELA cobre os itens reconhecidos e impede toques nessa área. Ela verifica a janela ativa para retirar a camada ao trocar de app. Voltar só funciona quando você toca no botão.");
        paragraph("Seus dados ficam no aparelho",
            "A VELA não grava, envia nem compartilha o conteúdo da tela. Só suas preferências ficam salvas. Revogue o acesso a qualquer momento nos ajustes da VELA ou do Android.");
        heading("No próximo passo");
        info("Em Acessibilidade, ative “"+getString(R.string.service_name)+"”. Em alguns aparelhos, abra Apps instalados primeiro.");
        gap(18);
        body.addView(p.button("Concordo e quero ativar",true,()->{
            opts.consent(true);
            if(FocusService.connected)go("home");
            else openAccessSettings();
        }),fill());gap(9);
        body.addView(p.button("Agora não",false,()->{opts.consent(false);back();}),fill());
    }
    private void openAccessSettings(){
        try{
            opening=true;
            startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS));
        }catch(android.content.ActivityNotFoundException e){
            opening=false;
            Toast.makeText(this,"Abra Acessibilidade nos ajustes do Android.",Toast.LENGTH_LONG).show();
        }
    }
    private void settings(){
        heading("Modo Foco");
        LinearLayout control=panel();
        boolean authorized=opts.consent()&&wasConnected;
        row(control,"Acessibilidade",authorized?"Conectada ao Android":"Toque para configurar o acesso",()->{
            if(authorized)openAccessSettings();else go("access");
        });
        if(opts.consent()||wasConnected){
            divider(control,15);
            row(control,"Desconectar VELA","Revogar o acesso e parar os filtros",()->{
                opts.consent(false);FocusService.revoke();render(true);
            });
        }
        divider(control,15);
        row(control,"Restaurar filtros","Voltar às escolhas iniciais de cada aplicativo",()->new AlertDialog.Builder(this,
                p.night?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert)
            .setTitle("Restaurar filtros?").setMessage("Instagram e YouTube ficarão selecionados. Suas escolhas de filtros nos seis aplicativos serão substituídas.")
            .setNegativeButton("Cancelar",null).setPositiveButton("Restaurar",(d,i)->{opts.reset();render(true);}).show());
        gap(22);heading("Aparência");
        LinearLayout appearance=panel();
        toggleRow(appearance,"Tema escuro",opts.prefs.contains("night")?"Escolha manual":"Seguindo o Android",p.night,this::theme);
        if(opts.prefs.contains("night")){
            divider(appearance,15);
            row(appearance,"Usar tema do sistema",null,()->{opts.systemTheme();render(true);});
        }
        gap(22);heading("Sobre a VELA");
        LinearLayout about=panel();
        row(about,"Como funciona",null,()->go("help"));divider(about,15);
        row(about,"Privacidade e contato",null,()->go("privacy"));divider(about,15);
        row(about,"Código aberto e licenças",null,()->go("licenses"));gap(18);
        body.addView(p.text("VELA "+BuildConfig.VERSION_NAME+"  ·  Grátis para sempre",p.mono,12,p.soft));
    }
    private void privacy(){
        title("Seus dados");
        paragraph("Acesso local e opcional","A VELA identifica a janela ativa e, nos aplicativos escolhidos, usa a API de Acessibilidade para analisar posições, estrutura, rótulos e textos curtos da tela. Isso pode incluir dados pessoais. Campos editáveis e senhas são ignorados.");
        paragraph("Finalidade","Essas informações permitem reconhecer e cobrir as áreas que você escolheu filtrar, interceptar toques nelas e retirar a cobertura quando você muda de tela. Voltar exige um toque seu.");
        paragraph("Retenção e compartilhamento","O conteúdo da tela é analisado em memória e descartado. A VELA não o salva, envia, vende nem compartilha. Não há conta, anúncios, análise de uso ou permissão de internet.");
        paragraph("Suas escolhas","O app guarda apenas preferências de filtros, tema, acesso e foco no aparelho. Para apagá-las, limpe os dados do app ou desinstale-o. Para parar o serviço, use Desconectar VELA ou os ajustes de Acessibilidade do Android.");
        paragraph("Contato","VELA · "+EMAIL+". Ao enviar um e-mail, você escolhe os dados que deseja compartilhar. Evite enviar conversas ou capturas com dados pessoais.");
        body.addView(p.button("Escrever para a VELA",true,()->{
            try{startActivity(new Intent(Intent.ACTION_SENDTO,Uri.parse("mailto:"+EMAIL)));}
            catch(android.content.ActivityNotFoundException notFound){
                Toast.makeText(this,EMAIL,Toast.LENGTH_LONG).show();
            }
        }),fill());
    }
    private void help(){
        title("Você escolhe o que ver.");
        paragraph("1. Escolha um app","Toque no nome para escolher o que ocultar. A chave ao lado do nome pausa os filtros daquele app sem perder sua seleção.");
        paragraph("2. Ative o Modo Foco","Leia o aviso e, se concordar, ative a VELA em Acessibilidade. A chave na paisagem permite pausar tudo a qualquer momento.");
        paragraph("3. Abra suas redes","Um cadeado cobre atalhos filtrados. Em áreas maiores, toque em Voltar para sair ou em Ajustar para mudar suas escolhas.");
        paragraph("Limites do Android","A VELA cobre o que reconhece na interface. Um vídeo pode continuar tocando sob a camada. Atualizações, idioma e elementos sem rótulo podem impedir o bloqueio ou ocultar algo por engano.");
        paragraph("Se algo estiver fora do lugar","Pause o Modo Foco e desmarque o filtro. Para reportar, escreva para "+EMAIL+" com o nome do app, a versão e a tela afetada.");
        body.addView(p.button("Voltar aos aplicativos",true,()->go("home")),fill());
    }
    private void licenses(){
        String[] files={"vela","pixelifysans","dmsans","ibmplexmono"};
        String[] titles={"VELA · MIT","Pixelify Sans","DM Sans","IBM Plex Mono"};
        if(screen.equals("licenses")){
            title("Código aberto");
            info("A VELA é gratuita e usa a licença MIT. As fontes são distribuídas sob a SIL Open Font License.");gap(20);
            LinearLayout list=panel();
            for(int j=0;j<files.length;j++){
                if(j>0)divider(list,15);
                String file=files[j];row(list,titles[j],null,()->go("license."+file));
            }
        }else{
            String file=screen.substring(8);
            try(InputStream input=getAssets().open("licenses/"+file+".txt")){
                ByteArrayOutputStream data=new ByteArrayOutputStream();byte[] buffer=new byte[2048];
                int n;
                while((n=input.read(buffer))!=-1)data.write(buffer,0,n);
                TextView text=p.text(new String(data.toByteArray(),StandardCharsets.UTF_8),p.mono,12,p.ink);
                text.setTextIsSelectable(true);body.addView(text,fill());
            }catch(java.io.IOException e){info("Licença indisponível. Entre em contato com "+EMAIL+".");}
        }
    }
}
