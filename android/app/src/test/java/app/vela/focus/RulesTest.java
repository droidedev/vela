package app.vela.focus;

import static org.junit.Assert.*;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import org.junit.Test;
import app.vela.focus.Rules.Mask;
import app.vela.focus.Rules.Node;

/** Sanitized accessibility snapshots. Coordinates are physical screen pixels. */
public class RulesTest {
    @Test public void sensitiveTreesNeverNeedTheirContent() {
        assertTrue(Rules.skipContent("com.instagram.android:id/direct_thread"));
        assertTrue(Rules.skipContent("message_body"));
        assertTrue(Rules.skipContent("Stories_Tray"));
        assertTrue(Rules.skipContent("com.twitter.android:id/tweet_text"));
        assertFalse(Rules.skipContent("pivot_home"));
        assertFalse(Rules.skipContent(null));
    }

    private static final String[][] PAGES = {
        {"instagram","reels","clips_viewer_view_pager","Reels","Clips","Reels"},
        {"instagram","explore","explore_grid","Explorar","Explore","Entdecken"},
        {"instagram","feed","home_feed","Início","Home","Startseite"},
        {"youtube","shorts","reel_watch_fragment_root","Shorts","YouTube Shorts","Shorts"},
        {"youtube","home","home_recommendations","Página inicial","Home","Startseite"},
        {"tiktok","forYou","for_you_feed","Para você","For you","Für dich"},
        {"tiktok","explore","explore_grid","Explorar","Explore","Entdecken"},
        {"x","forYou","for_you_timeline","Para você","For you","Für dich"},
        {"x","explore","explore_grid","Pesquisar","Explore","Suche"},
        {"facebook","reels","reels_viewer","Reels","Reels","Reels"},
        {"facebook","feed","home_feed","Início","Home","Startseite"},
        {"reddit","popular","popular_feed","Tudo","r/popular","Beliebt"},
        {"reddit","feed","home_feed","Início","Home","Startseite"},
    };
    private static final String[][] CARDS = {
        {"instagram","suggestions","suggested_posts","Sugestões para você","Suggested for you","Vorschläge für dich"},
        {"youtube","related","related_videos","Vídeos relacionados","Related videos","Ähnliche Videos"},
        {"youtube","endscreen","end_screen","Tela final","End screen","Abspann"},
        {"youtube","search","extra_search_suggestions","As pessoas também assistiram","People also watched","Andere Nutzer sahen auch"},
        {"tiktok","suggestions","suggested_accounts","Contas sugeridas","Suggested accounts","Vorgeschlagene Konten"},
        {"x","trends","trending_topics","Assuntos do momento","Trending","Trends"},
        {"x","suggestions","who_to_follow","Quem seguir","Who to follow","Wem folgen"},
        {"facebook","suggestions","suggested_posts","Sugestões para você","Suggested for you","Vorschläge für dich"},
        {"reddit","suggestions","community_suggestions","Comunidades recomendadas","Recommended communities","Empfohlene Communitys"},
    };

    static final class Screen {
        final List<Node> nodes=new ArrayList<>();
        final int root=box(-1,"",0,2400);
        final int header=box(root,"toolbar",128,254);
        final int body=add(root,"","","RecyclerView",false,false,true,0,254,1080,2211);
        final int nav=box(root,"bottom_navigation",2211,2337);

        int add(int p,String id,String name,String role,boolean selected,boolean clickable,boolean scroll,
                int l,int t,int r,int b) {
            nodes.add(new Node(p,id.isEmpty()?null:"app.test:id/"+id,name,"android.widget."+role,
                    selected,clickable,scroll,l,t,r,b));
            return nodes.size()-1;
        }
        int box(int p,String id,int top,int bottom) {
            return add(p,id,"","LinearLayout",false,false,false,0,top,1080,bottom);
        }
        int text(int p,String id,String name,int t,int b) {
            return add(p,id,name,"TextView",false,false,false,0,t,1080,b);
        }
        int tab(String label, boolean selected, int index) {
            return add(nav,"",label,"Button",selected,true,false,index*270,2211,(index+1)*270,2337);
        }
        int card(String id,String label) {
            int card=box(body,id,735,1410);
            add(card,"",label,"Heading",false,false,false,0,923,1080,1032);
            add(card,"","Open","Button",false,true,false,0,1032,1080,1200);
            return card;
        }
        List<Mask> find(String app,String... features) {
            return Rules.detect(app,new HashSet<>(Arrays.asList(features)),nodes,1080,2400);
        }
    }

    static Mask only(List<Mask> result,String key,int x1,int y1,int x2,int y2) {
        assertEquals("Mask count for "+key,1,result.size());
        Mask m=result.get(0);
        assertEquals(key,m.key);
        assertArrayEquals("Visible bounds for "+key,new int[]{x1,y1,x2,y2},new int[]{m.left,m.top,m.right,m.bottom});
        return m;
    }

    @Test public void allFeaturesByResourceIdAndOnlyWhenIndividuallyEnabled() {
        for(String[] a : PAGES) {
            Screen s=new Screen();
            s.box(s.body,a[2],350,1700);
            only(s.find(a[0],a[1]),a[1],0,350,1080,1700);
            assertTrue(s.find(a[0],"unknown").isEmpty());
            assertTrue(s.find(a[0]).isEmpty());
        }
        for(String[] a : CARDS) {
            Screen s=new Screen();
            s.card(a[2],"");
            only(s.find(a[0],a[1]),a[1],0,735,1080,1410);
            assertTrue(s.find(a[0],"unknown").isEmpty());
        }
        assertEquals(22,PAGES.length+CARDS.length);
    }

    @Test public void allFeaturesByLocalizedNavigationOrBoundedHeadingWithoutSemanticIds() {
        for(int lang=3;lang<=5;lang++) {
            for(String[] a : PAGES) {
                Screen s=new Screen();
                s.tab(a[lang],true,0);
                only(s.find(a[0],a[1]),a[1],0,254,1080,2211);
            }
            for(String[] a : CARDS) {
                Screen s=new Screen();
                s.card("",a[lang]);
                s.text(s.body,"","Ordinary result",1410,1510);
                only(s.find(a[0],a[1]),a[1],0,735,1080,1410);
            }
        }
    }

    @Test public void navigationButtonCanOwnSelectedLabelAndTalkBackMetadata() {
        Screen s=new Screen();
        int parent=s.tab("",true,0);
        s.add(parent,"","Reels, Aba 3 de 5","TextView",false,false,false,38,2274,182,2310);
        only(s.find("instagram","reels"),"reels",0,254,1080,2211);
        Screen other=new Screen();
        other.tab("  PARA  VOCÊ, guia, 1 de 2, selecionada",false,0);
        only(other.find("x","forYou"),"forYou",0,254,1080,2211);
    }

    @Test public void aPersistentSearchButtonDoesNotImplyAnActiveQuery() {
        Screen s=new Screen();
        s.tab("Home",true,0);
        int box=s.add(s.header,"search_box","","LinearLayout",false,false,false,800,128,1080,254);
        s.add(box,"","Buscar","Button",false,true,false,800,128,1080,254);
        only(s.find("youtube","home"),"home",0,254,1080,2211);
        s.add(box,"search_clear","Clear","Button",false,true,false,800,128,1080,254);
        assertTrue(s.find("youtube","home").isEmpty());
    }

    @Test public void youtube21KeepsQueryAndScrollResultsUnderSelectedHomePivot() {
        Screen s=new Screen();
        s.tab("Home",true,0);s.tab("Shorts",false,1);
        s.box(s.body,"results",254,2211);
        int box=s.box(s.header,"search_box",128,254);
        s.text(box,"search_query","",149,233);
        only(s.find("youtube","home","shorts","search"),"shorts",270,2211,540,2337);
        assertTrue(Rules.skipContent("com.google.android.youtube:id/search_query"));
        s.card("","People also watched");
        only(s.find("youtube","home","search"),"search",0,735,1080,1410);
    }
    @Test public void youtube21LeavesHistorySettingsInteractiveAndShieldsShorts() {
        Screen s=new Screen();
        s.tab("Home",true,0);s.tab("Shorts",false,1);
        s.add(s.body,"","Update setting","Button",false,true,false,77,1282,1003,1377);
        only(s.find("youtube","home","shorts"),"shorts",270,2211,540,2337);
    }
    @Test public void longSponsoredDescriptionProtectsAdWithoutKeepingBody() {
        String suffix=" example".repeat(25);
        Screen s=new Screen();
        s.tab("Home",true,0);
        String ad=Rules.shortLabel("Sponsored - A title\n"+suffix);
        assertEquals("sponsored",ad);
        assertEquals("",Rules.shortLabel("Regular title"+suffix));
        s.text(s.body,"",ad,388,2120);
        assertTrue(s.find("youtube","home").isEmpty());
    }
    @Test public void screenWithNativeYouTubePivotStructureReservesSearchAndSubscriptions() {
        // Button plus nested label, as in the emulator's 19.17.42 pivot bar.
        Screen s=new Screen();
        s.add(s.header,"menu_search","Search","Button",false,true,false,848,128,975,254);
        int strip=s.add(s.root,"pivot_bar","","HorizontalScrollView",false,false,false,0,2211,1080,2337);
        int row=s.box(strip,"",2211,2337);
        int x=0;
        for(String label : new String[]{"Home","Shorts","Subscriptions","Library"}) {
            boolean home=x==0;
            int b=s.add(row,"",label,"Button",home,true,false,x,2211,x+270,2337);
            s.add(b,"text",label,"TextView",home,false,false,x+80,2293,x+190,2323);
            x+=270;
        }
        only(s.find("youtube","home"),"home",0,254,1080,2211);
        only(s.find("youtube","shorts"),"shorts",270,2211,540,2337);
        assertEquals(2,s.find("youtube","shorts","home").size());
        s.text(s.body,"title","Update available",1312,1415);
        only(s.find("youtube","shorts","home"),"shorts",270,2211,540,2337);
    }

    @Test public void unselectedShortcutNeverHidesTheFeedAndSearchTabsRemainAccessible() {
        Screen s=new Screen();
        s.tab("Seguindo",true,0);
        s.tab("Para você",false,1);
        s.tab("Explorar",false,2);
        only(s.find("x","forYou","explore"),"forYou",270,2211,540,2337);
        assertTrue(s.find("instagram","explore").isEmpty());
        Screen subs=new Screen();
        subs.tab("Início",false,0);
        subs.tab("Shorts",false,1);
        subs.tab("Inscrições",true,2);
        only(subs.find("youtube","shorts","home"),"shorts",270,2211,540,2337);
    }

    @Test public void hiddenShortcutsDoNotBlockAnEntireBottomOrTopBar() {
        Screen s=new Screen();
        int top=s.box(s.root,"top_tabs",254,400);
        s.add(top,"","Para você","Button",true,true,false,0,254,540,400);
        s.add(top,"","Seguindo","Button",false,true,false,540,254,1080,400);
        only(s.find("tiktok","forYou"),"forYou",0,400,1080,2211);
    }

    @Test public void condensedTopTabsWorkWithoutResourceIdsOnClickableSiblings() {
        Screen s=new Screen();
        int top=s.box(s.root,"",254,400);
        s.add(top,"","For You","Button",false,true,false,0,254,540,400);
        s.add(top,"","Following","Button",true,true,false,540,254,1080,400);
        only(s.find("x","forYou"),"forYou",0,254,540,400);
        s.box(s.body,"for_you_feed",400,1900);
        only(s.find("x","forYou"),"forYou",0,254,540,400);
    }

    @Test public void visibleInboxButtonIsProtectedAndDoesNotDisableHomeFeedRule() {
        Screen s=new Screen();
        s.tab("Home",true,0);
        s.add(s.header,"inbox","Inbox","ImageButton",false,true,false,920,140,1060,242);
        only(s.find("instagram","feed"),"feed",0,254,1080,2211);
        s.box(s.body,"direct_thread",600,2200);
        assertTrue(s.find("instagram","feed").isEmpty());
    }

    @Test public void offscreenControlAndAdjacentResultDoNotBecomePartOfACard() {
        Screen s=new Screen();
        s.tab("Home",false,0);
        s.add(s.nav,"clips_tab","Reels","Button",false,true,false,0,2600,260,2715);
        s.text(s.body,"","Shorts",500,600);
        s.text(s.body,"","An unrelated post",700,950);
        assertTrue(s.find("instagram","reels").isEmpty());
        assertTrue(s.find("youtube","shorts").isEmpty());
        s.card("","Shorts");
        only(s.find("youtube","shorts"),"shorts",0,735,1080,1410);
    }

    @Test public void storiesRemainUsableWithAFeedOrWithJustSuggestionBlocking() {
        for(String site : new String[]{"instagram","facebook"}) {
            Screen s=new Screen();
            s.tab("Início",true,0);
            int tray=s.box(s.body,"stories_tray",254,607);
            s.card("","Suggested for you");
            s.text(tray,"","Suggested for you",300,400);
            only(s.find(site,"feed","suggestions"),"feed",0,607,1080,2211);
            only(s.find(site,"suggestions"),"suggestions",0,735,1080,1410);
            Screen labelOnly=new Screen();
            labelOnly.tab("Home",true,0);
            int row=labelOnly.box(labelOnly.body,"",254,607);
            labelOnly.add(row,"","Your story","Button",false,true,false,20,426,220,590);
            only(labelOnly.find(site,"feed"),"feed",0,607,1080,2211);
        }
    }

    @Test public void ordinaryWordsInMessagesAndCommentsDoNotTripRules() {
        for(String[] a : CARDS) {
            for(String scope:new String[]{"comments","comment_section","direct_thread","inbox","profile_view","story_viewer"}) {
                Screen s=new Screen();
                int parent=s.box(s.body,scope,610,1750);
                int item=s.box(parent,"",720,1300);
                s.text(item,"",a[3],730,820);
                s.text(item,"","I sent you a video",835,1000);
                assertTrue(a[0]+" "+scope,s.find(a[0],a[1]).isEmpty());
            }
        }
        Screen s=new Screen();
        s.card("","Sugestões para você");
        s.tab("Mensagens",true,0);
        assertTrue(s.find("instagram","suggestions").isEmpty());
    }

    @Test public void ignoredTitlesAndUntrustedTextDoNotMaskAnOrdinaryCard() {
        Screen s=new Screen();
        s.card("","I sometimes watch Shorts");
        int post=s.box(s.body,"",1450,2000);
        s.text(post,"post_title","Shorts",1450,1550);
        s.text(post,"post_caption","Reels",1560,1660);
        s.text(post,"","Suggested for you",1700,1800);
        assertTrue(s.find("youtube","shorts","related").isEmpty());
        assertTrue(s.find("instagram","reels","suggestions").isEmpty());
    }

    @Test public void activeSearchAndResultsDoNotBecomeExploreOrHome() {
        for(String scope:new String[]{"search_results","search_autocomplete","vela_active_search"}) {
            Screen s=new Screen();
            s.tab("Explorar",true,0);
            s.box(s.body,"explore_grid",254,2211);
            s.add(s.header,scope,"Reels","EditText",true,true,false,90,128,900,254);
            assertTrue(s.find("instagram","explore","reels").isEmpty());
        }
        Screen results=new Screen();
        results.tab("Home",true,0);
        results.box(results.body,"search_results",254,2211);
        results.card("","People also watched");
        only(results.find("youtube","home","search"),"search",0,735,1080,1410);
    }

    @Test public void relatedAndEndScreenStayBoundedInsideWatchMode() {
        Screen s=new Screen();
        s.tab("Home",true,0);
        int player=s.box(s.body,"player_view",254,856);
        s.box(player,"end_screen",325,705);
        s.box(player,"player_controls_bar",705,856);
        s.box(s.body,"comments",856,1230);
        s.box(s.body,"related_videos",1230,2030);
        assertTrue(s.find("youtube","home").isEmpty());
        only(s.find("youtube","endscreen"),"endscreen",0,325,1080,705);
        only(s.find("youtube","related"),"related",0,1230,1080,2030);
    }

    @Test public void visibleAdBadgesProtectTheWholeCreativeEvenWhenOutsideTheTarget() {
        String[] ads={"Sponsored", "Patrocinado", "Gesponsert", "Promoted", "Ad • 0:15",
                "Anúncio 1 de 2", "Werbung 2 von 2", "Publicidade", "Anzeige", "Sponsored · Example",
                "Parceria paga", "Bezahlte Partnerschaft", "Ad 0:07"};
        for(String[] a : PAGES) {
            for(String label : ads) {
                Screen s=new Screen();
                s.tab(a[4],true,0);
                s.box(s.body,a[2],350,1700);
                s.add(s.body,"",label,"TextView",false,false,false,34,1700,242,1780);
                assertTrue(a[0]+" "+label,s.find(a[0],a[1]).isEmpty());
            }
        }
        for(String[] a : CARDS) {
            Screen s=new Screen();
            int card=s.card(a[2],a[3]);
            s.text(card,"sponsored_label","",750,800);
            assertTrue(a[0]+" "+a[1],s.find(a[0],a[1]).isEmpty());
        }
    }

    @Test public void neverCoverVideoAdControlsOrLeaveShortcutOverlaysOnTop() {
        for(String[] marker : new String[][]{
                {"ad_overlay",""}, {"player_ad_container",""}, {"skip_ad_button_text",""},
                {"ad_skip_button",""}, {"ad_info_button",""}, {"ad_badge",""}, {"title","Sponsored"},
                {"","Skip ads, Button"}, {"","Pular anúncio"}, {"","Anzeige überspringen"},
                {"","About this ad"}, {"","Visitar anunciante"}}) {
            Screen s=new Screen();
            s.tab("Home",true,0);
            s.tab("Shorts",false,1);
            int player=s.box(s.body,"player_view",254,856);
            s.box(player,"end_screen",325,705);
            assertEquals(2,s.find("youtube","endscreen","shorts").size());
            s.add(player,marker[0],marker[1],"ImageButton",false,true,false,812,550,1078,705);
            assertTrue(Arrays.toString(marker),s.find("youtube","endscreen","shorts").isEmpty());
            s.nodes.remove(s.nodes.size()-1);
            assertEquals(2,s.find("youtube","endscreen","shorts").size());
        }
    }

    @Test public void nativeDialogConsentAndAccountPromptsOverrideAllPreviousMatches() {
        // The native YouTube consent flow uses a modal_container around a WebView.
        for(String[] marker : new String[][]{
                {"modal_container","","WebView"}, {"","","AlertDialog"}, {"alertTitle","","TextView"},
                {"age_gate","","View"}, {"permission_message","","TextView"}, {"login_form","","View"},
                {"account_verification","","View"}, {"security_warning","","TextView"},
                {"","Before you continue to YouTube","Heading"}, {"","Aceitar tudo","Button"},
                {"","Alle ablehnen","Button"}, {"","Sign in to confirm your age","TextView"},
                {"","Confirme sua identidade","Heading"}, {"","Sicherheitswarnung","Heading"},
                {"","Entrar","Button"}, {"","Anmelden","Button"}}) {
            Screen s=new Screen();
            s.tab("Home",true,0);
            s.tab("Shorts",false,1);
            s.card("related_videos","");
            s.add(s.root,marker[0],marker[1],marker[2],false,false,false,150,700,930,1300);
            assertTrue(Arrays.toString(marker),s.find("youtube","home","shorts","related").isEmpty());
        }
    }

    @Test public void incidentalTextAndOffscreenGuardsDoNotDisableBlocking() {
        Screen s=new Screen();
        s.tab("Home",true,0);
        s.tab("Shorts",false,1);
        s.add(s.header,"","Sign in","Button",false,true,false,812,128,1078,254);
        s.text(s.body,"video_title","Sponsored",412,476);
        s.text(s.body,"post_caption","Pular anúncio",580,620);
        s.text(s.body,"post_body","Confirme sua identidade",662,717);
        s.text(s.body,"username","Ad",720,787);
        s.text(s.body,"adapter","Advertisement techniques",792,840);
        s.text(s.body,"add_to_queue","Adicionar",860,911);
        s.text(s.body,"address","How to skip ads",930,970);
        s.text(s.body,"remove_ads_button","Remove ads",978,1000);
        s.text(s.body,"ad_free_trial","Ad-free trial",1100,1140);
        s.text(s.body,"","Sign in to continue the story",1000,1090);
        s.text(s.body,"","Adventures",1240,1312);
        s.box(s.body,"ad_container",2400,2900);
        s.box(s.root,"modal_container",0,0);
        only(s.find("youtube","home"),"home",0,254,1080,2211);
        only(s.find("youtube","shorts"),"shorts",270,2211,540,2337);
    }

    @Test public void staleAndOversizeRectanglesNeverEscapeTheWindow() {
        Screen s=new Screen();
        s.add(500,"who_to_follow","","LinearLayout",false,false,false,-150,1580,1220,2140);
        s.add(-1,"who_to_follow","","Button",false,true,false,0,0,0,0);
        only(s.find("x","suggestions"),"suggestions",0,1580,1080,2140);
        assertTrue(s.find("anotherApp","suggestions").isEmpty());
        assertTrue(Rules.detect("x",Collections.singleton("suggestions"),s.nodes,0,2400).isEmpty());
    }
}
