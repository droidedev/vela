package app.vela.focus;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Stateless matching of the foreground accessibility tree. Only filter names
 * and screen-pixel rectangles are returned. The tree is never cached.
 * The service must check the package and user consent before collecting a snapshot.
 */
public final class Rules {
    private Rules() {}

    private static final Pattern MARKS = Pattern.compile("\\p{M}+");
    private static final Pattern SPACE = Pattern.compile("[\\s\\u00a0\\u202f]+");
    private static final Pattern SELECTED = Pattern.compile(
            "(?:^|[,;·] *)(?:selected|selecionad[oa]|ausgewahlt)(?:$| *[,;·])");
    // TalkBack metadata is occasionally included in contentDescription itself.
    // Remove only known decorations. A title like "My favorite Reels" never matches.
    private static final Pattern PREFIX = Pattern.compile(
            "^(?:selected|selecionad[oa]|ausgewahlt) *[,;·] *");
    private static final Pattern SUFFIX = Pattern.compile(
            "(?: *[,;·] *(?:selected|selecionad[oa]|ausgewahlt|button|botao|schaltflache|"
            + "(?:(?:tab|aba|guia|reiter) *)?(?:[0-9]+ (?:of|von|de) [0-9]+)|tab|aba|guia|reiter))+$");

    private static String text(String value) {
        if (value == null || value.length() > 128) return "";
        String s = value.trim().toLowerCase(Locale.ROOT);
        for (int i = 0; i < s.length(); i++) {
            if (s.charAt(i) >= 128) {
                s = MARKS.matcher(Normalizer.normalize(s, Normalizer.Form.NFD)).replaceAll("");
                break;
            }
        }
        return SPACE.matcher(s).replaceAll(" ");
    }

    static boolean skipContent(String id) {
        if (id == null) return false;
        String key = id.substring(id.lastIndexOf('/') + 1).toLowerCase(Locale.ROOT);
        return PRIVATE.contains(key) || USER_TEXT.contains(key) || STORIES.contains(key)
                || key.equals("search_query");
    }

    static String shortLabel(CharSequence value) {
        if(value==null)return "";
        if(value.length()<=128)return value.toString();
        // A combined description may contain a sponsor badge followed by an
        // entire paragraph. Check just the prefix, retaining no body text.
        String prefix=text(value.subSequence(0,64).toString());
        return AD_LABEL.matcher(prefix).matches() ? "sponsored" : "";
    }

    public static final class Node {
        public final int parent, left, top, right, bottom;
        public final String id, label, role;
        public final boolean selected, clickable, scrollable;

        public Node(int parent, String id, String label, String role, boolean selected,
                    boolean clickable, boolean scrollable, int left, int top, int right, int bottom) {
            this.parent = parent;
            String name = id == null ? "" : id;
            this.id = name.substring(name.lastIndexOf('/') + 1).toLowerCase(Locale.ROOT);
            String raw = text(label);
            this.label = SUFFIX.matcher(PREFIX.matcher(raw).replaceFirst("")).replaceFirst("");
            this.role = role == null ? "" : role.toLowerCase(Locale.ROOT);
            this.selected = selected || SELECTED.matcher(raw).find();
            this.clickable = clickable;
            this.scrollable = scrollable;
            this.left = left;
            this.top = top;
            this.right = right;
            this.bottom = bottom;
        }

        int width() { return right - left; }
        int height() { return bottom - top; }
        boolean list() {
            return scrollable || role.endsWith("scrollview") || role.endsWith("listview")
                    || role.endsWith("recyclerview") || role.endsWith("viewpager");
        }
    }

    public static final class Mask {
        public final String key;
        public final int left, top, right, bottom;

        public Mask(String key, int left, int top, int right, int bottom) {
            this.key = key;
            this.left = left;
            this.top = top;
            this.right = right;
            this.bottom = bottom;
        }

        long area() { return (long) (right - left) * (bottom - top); }
    }

    private static Set<String> names(String list) {
        Set<String> result = new HashSet<>();
        Collections.addAll(result, list.split("\\|"));
        return result;
    }

    private static final Set<String> NAV = names("bottom_navigation|bottom_nav|bottom_bar|bottom_navigation_bar|"
            + "tab_bar|tabs|top_tabs|tab_layout|pivot_bar|navigation_bar|navigation_rail|tab_strip");
    private static final Set<String> TABS = names("pivot_button|pivot_bar_item|tab_button|tab|navigation_bar_item|"
            + "bottom_navigation_item|tab_icon|tab_label|tab_text");
    private static final Set<String> CHROME = names("toolbar|action_bar|top_bar|search_box|search_bar|"
            + "search_field|search_edit_text|action_bar_search_edit_text|search_input|new_post|composer|"
            + "back_button|close_button|mini_player|mini_player_bar|play_pause_button|fullscreen_button|"
            + "player_controls_bar|seek_bar|time_bar|player_control_play_pause_replay_button");
    private static final Set<String> STORIES = names("stories|stories_tray|stories_row|story_tray|reels_tray|"
            + "reels_tray_container|reel_tray|stories_container|story_rail|story_ring|story_bar|stories_carousel");
    private static final Set<String> STORY_LABELS = names("stories|historias|sua historia|seu story|seus stories|"
            + "your story|deine story|criar story|create story|story erstellen");
    private static final Set<String> PRIVATE = names("messages|messages_list|message_list|direct_thread|"
            + "direct_thread_recycler_view|direct_inbox|inbox|chat_thread|conversation|story_viewer|"
            + "reel_viewer|reel_viewer_container|reel_viewer_view_pager|profile_view|profile_grid|"
            + "profile_header|profile_page|channel_page|community_page|subreddit_page|comments_sheet|"
            + "comments_dialog|comment_thread|share_sheet|bottom_sheet_dialog|compose_post|create_post");
    private static final Set<String> USER_TEXT = names("post_caption|post_title|post_body|tweet_text|"
            + "message_text|message_body|comment_text|comments|comment_section|comment_list|live_chat|"
            + "video_title|video_description|row_feed_textview_comments|row_feed_comment_textview_layout|"
            + "caption|caption_text|username|display_name|profile_name|description|chat_message|playlist");
    private static final Set<String> RESULTS = names("vela_active_search|search_results|search_results_list|search_results_container|"
            + "typeahead|autocomplete|search_autocomplete|search_result_list|search_suggestions_list");
    private static final Set<String> UPDATE_NOTICE = names("update available|update required|atualizacao disponivel|"
            + "atualizacao necessaria|update verfugbar|aktualisierung verfugbar|aktualisierung erforderlich");
    // Match whole resource-name components. "add_button", "adapter" and "address"
    // are ordinary UI. An ad badge or skip control may be a sibling of the creative.
    private static final Pattern PROTECTED_ID = Pattern.compile(
            "(?:^|_)(?:dialog|modal|advertisement|sponsored|promoted|skip_ads?|about_this_ad|in_?stream_ad|ad_button|"
            + "ads?_(?:view|banner|root|screen|container|layout|wrapper|slot|break|card|unit|creative|video|player|"
            + "overlay|companion|choices|info|disclosure|label|badge|attribution|indicator|"
            + "controls?|skip|action|click|cta|link|progress|duration|timer|countdown|text|title))(?:_|$)");
    private static final Set<String> PROTECTED_VIEWS = names("alerttitle|alertdialog|dialogtitle|buttonpanel|"
            + "design_bottom_sheet|bottom_sheet|action_sheet|ad|ads|adview|adbadge|skipadbutton|skipadsbutton|"
            + "adchoices|adchoices_icon|visit_advertiser|advertiser_link|"
            + "consent_screen|consent_form|cookie_consent|privacy_prompt|permission_prompt|permission_message|"
            + "safety_prompt|safety_notice|safety_warning|security_warning|security_check|account_prompt|"
            + "account_verification|verify_account|identity_verification|age_verification|age_gate|"
            + "login_form|login_prompt|sign_in_prompt|sign_in_form|sign_in_required|account_chooser|"
            + "two_factor_authentication|captcha|password_input|password_field");
    private static final Set<String> PROMPTS = names("before you continue to youtube|antes de continuar para o youtube|"
            + "bevor sie zu youtube weitergehen|sign in to continue|log in to continue|faca login para continuar|"
            + "entre para continuar|anmelden, um fortzufahren|verify your identity|confirme sua identidade|"
            + "identitat bestatigen|verify your account|verifique sua conta|konto bestatigen|"
            + "confirm your age|verify your age|sign in to confirm your age|confirme sua idade|"
            + "faca login para confirmar sua idade|alter bestatigen|security check|verificacao de seguranca|"
            + "sicherheitsuberprufung|safety warning|aviso de seguranca|sicherheitswarnung");
    private static final Set<String> CONSENT_ACTIONS = names("accept all|reject all|aceitar tudo|rejeitar tudo|"
            + "aceitar todos|rejeitar todos|alle akzeptieren|alle ablehnen");
    private static final Set<String> ACCOUNT_ACTIONS = names("sign in|log in|entrar|fazer login|anmelden|einloggen");
    private static final Pattern AD_LABEL = Pattern.compile(
            "(?:ad|ads|advertisement|sponsored|promoted|anuncio|anuncios|patrocinad[oa]|promovid[oa]|"
            + "publicidade|werbung|anzeige|gesponsert|paid partnership|parceria paga|bezahlte partnerschaft)"
            + "(?: [0-9]+ (?:of|de|von) [0-9]+)?(?: *[•·|,:] *.+| [–—-] .+| [0-9]+:[0-9]{2})?");
    private static final Set<String> YOUTUBE_HISTORY = names("update setting|update settings|"
            + "atualizar configuracao|atualizar configuracoes|einstellung aktualisieren|einstellungen aktualisieren|"
            + "your youtube history is off|seu historico do youtube esta desativado|dein youtube-verlauf ist deaktiviert");
    private static final Set<String> AD_CONTROLS = names("skip ad|skip ads|skip advertisement|about this ad|"
            + "why this ad?|visit advertiser|ad choices|pular anuncio|pular anuncios|saltar anuncio|"
            + "saltar anuncios|sobre este anuncio|por que este anuncio?|visitar anunciante|"
            + "anzeige uberspringen|anzeigen uberspringen|werbung uberspringen|uber diese anzeige|"
            + "warum sehe ich diese anzeige?|werbetreibenden besuchen");
    private static final Set<String> PLAYER = names("player_view|watch_player|video_player|player_container|"
            + "player_fragment|player_controls_root|player_overlays|youtube_player_view");
    private static final Set<String> TOOL_LABELS = names("search|pesquisar|buscar|suche|suchen|back|voltar|"
            + "zuruck|close|fechar|schliessen|create|criar|erstellen");

    private static final String HOME = "home|inicio|pagina inicial|startseite|feed inicial";
    private static final String EXPLORE = "explore|explorar|entdecken|discover|descobrir|"
            + "search and explore|pesquisar e explorar|suchen und entdecken";
    private static final String SEARCH = "search|pesquisar|buscar|suche|suchen";
    private static final String FOR_YOU = "for you|para voce|para ti|fur dich";
    private static final String SUGGESTED = "suggested for you|suggestions for you|recommended for you|"
            + "suggested post|suggested posts|sugestao para voce|sugestoes para voce|sugestoes para ti|"
            + "sugerido para voce|sugerida para voce|publicacao sugerida|publicacoes sugeridas|"
            + "posts sugeridos|vorschlage fur dich|fur dich vorgeschlagen|vorgeschlagene beitrage";
    private static final String ACCOUNTS = "suggested accounts|suggested users|contas sugeridas|"
            + "vorgeschlagene konten|vorgeschlagene accounts|empfohlene konten";
    private static final String SAFE = "_private", OTHER = "_other";

    private static final class Book {
        final Map<String,String> tabIds = new HashMap<>(), tabs = new HashMap<>();
        final Map<String,String> panels = new HashMap<>(), cards = new HashMap<>(), headings = new HashMap<>();
        Book() {
            tab(SAFE, "profile_tab|inbox_tab|direct_tab|messages_tab|tab_avatar|account_tab",
                    "messages|mensagens|nachrichten|inbox|caixa de entrada|posteingang|direct|chat|"
                    + "profile|perfil|profil|your profile|seu perfil|you|voce|du|comments|comentarios|kommentare");
            tab(OTHER,"subscriptions_tab|following_tab|friends_tab|library_tab",
                    "following|seguindo|a seguir|folge ich|abos|subscriptions|inscricoes|abonnements|"
                    + "friends|amigos|freunde|library|biblioteca|mediathek|notifications|notificacoes|"
                    + "benachrichtigungen|communities|comunidades|communitys|groups|grupos|gruppen");
        }
        void add(Map<String,String> map, String key, String names) {
            for (String name : names.split("\\|")) if (!name.isEmpty()) map.put(name, key);
        }
        Book tab(String key, String ids, String labels) {
            add(tabIds,key,ids); add(tabs,key,labels); return this;
        }
        Book panel(String key, String ids) {
            add(panels,key,ids); return this;
        }
        Book card(String key, String ids, String labels) {
            add(cards,key,ids); add(headings,key,labels); return this;
        }
    }

    private static final Map<String,Book> BOOKS = new HashMap<>();
    static {
        for (String app : new String[] {"instagram","facebook"}) {
            Book b = new Book()
                .tab("feed", "home_tab|feed_tab|tab_home", HOME)
                .panel("feed", "home_feed|home_feed_list|feed_home|news_feed")
                .tab("reels", "clips_tab|reels_tab|tab_reels", "reels|clips")
                .panel("reels", "clips_viewer_view_pager|clips_viewer|clips_viewer_container|clips_viewer_root|"
                        + "reels_viewer|reels_player|reels_view_pager|clips_swipe_refresh_layout")
                .card("reels", "clips_carousel|clips_shelf|reels_shelf|reels_carousel|reels_feed_unit|"
                        + "feed_reels_media|clips_feed_unit", "reels|reels and short videos|reels e videos curtos")
                .card("suggestions","suggested_posts|suggested_post|suggested_accounts|suggested_user_card|"
                        + "suggested_users|suggested_follow|suggested_posts_container",SUGGESTED+"|"+ACCOUNTS);
            if (app.equals("instagram")) {
                b.tab("explore","search_tab|explore_tab|tab_search",EXPLORE+"|"+SEARCH)
                 .panel("explore","explore_grid|explore_feed|explore_grid_view|explore_recycler_view|explore_recycler");
            } else {
                b.card("suggestions","people_you_may_know|suggested_groups|suggested_pages",
                        "people you may know|pessoas que voce talvez conheca|pessoas que talvez conhecas|"
                        + "personen, die du kennen konntest|suggested groups|suggested pages|grupos sugeridos|paginas sugeridas");
            }
            BOOKS.put(app,b);
        }
        BOOKS.put("youtube", new Book()
            .tab("home","home_tab|tab_home|pivot_home",HOME)
            .panel("home","home_feed|home_feed_list|home_recommendations|browse_home")
            .tab("shorts","shorts_tab|tab_shorts|pivot_shorts","shorts|youtube shorts")
            .panel("shorts","reel_watch_fragment_root|reel_player_page_container|reel_recycler|"
                    + "shorts_player|shorts_viewer|shorts_pager|reel_player_overlay")
            .card("shorts","shorts_shelf|reel_shelf|shorts_container|shorts_carousel|reel_shelf_renderer",
                    "shorts|youtube shorts")
            .card("related","related_videos|related_results|watch_next_secondary_results|related_video_list|"
                    + "related_video|watch_next_recommendations","related videos|videos relacionados|ahnliche videos|"
                    + "weitere videos|proximos videos|up next|a seguir|als nachstes|more like this")
            .card("endscreen","end_screen|endscreen|end_screen_overlay|endscreen_overlay|endscreen_element|"
                    + "end_screen_video|endscreen_video|video_wall|autonav_endscreen|player_end_screen|"
                    + "endscreen_video_wall","end screen|endscreen|tela final|abspann")
            .card("search","extra_search_suggestions|search_refinement_card|search_refinements|"
                    + "related_searches|search_suggestion_shelf|people_also_watched","people also watched|"
                    + "people also search for|related to your search|previously watched|new for you|explore more|"
                    + "as pessoas tambem assistiram|as pessoas tambem pesquisaram|as pessoas tambem pesquisam|"
                    + "relacionados a sua pesquisa|pesquisas relacionadas|novidades para voce|assistidos anteriormente|"
                    + "explorar mais|ahnliche suchanfragen|andere nutzer sahen auch|andere sahen auch|"
                    + "andere suchten auch nach|neu fur dich|bereits angesehen|mehr entdecken"));
        for (String app : new String[] {"tiktok","x"}) {
            Book b = new Book()
                .tab("forYou","for_you_tab|tab_for_you|foryou_tab",FOR_YOU)
                .panel("forYou","for_you_feed|for_you_timeline|foryou_feed|for_you_page")
                .tab("explore","explore_tab|discover_tab|tab_explore",EXPLORE)
                .panel("explore","explore_grid|explore_feed|explore_timeline|discover_feed");
            if (app.equals("tiktok")) {
                b.card("suggestions","suggested_accounts|suggested_users|recommend_accounts",ACCOUNTS);
            } else {
                b.tab("explore","search_tab|tab_search",SEARCH)
                 .card("suggestions","who_to_follow|who_to_follow_module|suggested_accounts",
                         "who to follow|you might like|quem seguir|talvez voce curta|talvez goste|"
                         + "wem folgen|wem folgen?|wem du folgen konntest|das konnte dir gefallen")
                 .card("trends","trending_topics|trend_module|trends|trends_for_you|trends_list",
                         "trends|trending|trends for you|what’s happening|what's happening|assuntos do momento|"
                         + "assuntos do momento para voce|tendencias|o que esta acontecendo|trends fur dich");
            }
            BOOKS.put(app,b);
        }
        BOOKS.put("reddit",new Book()
            .tab("feed","home_tab|tab_home",HOME)
            .panel("feed","home_feed|home_listing|home_feed_list")
            .tab("popular","popular_tab|all_tab|tab_popular|tab_all","popular|r/popular|r/all|todos|tudo|all|beliebt|alle")
            .panel("popular","popular_feed|all_feed|popular_listing|all_listing")
            .card("suggestions","community_suggestions|suggested_communities|recommended_communities|"
                    + "community_recommendations|similar_communities","recommended communities|suggested communities|"
                    + "communities you may like|communities you might like|recommended for you|popular near you|"
                    + "comunidades recomendadas|comunidades sugeridas|comunidades que talvez voce curta|"
                    + "popular perto de voce|recomendado para voce|empfohlene communitys|empfohlene communities|"
                    + "beliebt in deiner nahe|vorgeschlagene communitys"));
    }

    public static List<Mask> detect(String site, Set<String> enabled, List<Node> nodes, int width, int height) {
        Book book = BOOKS.get(site);
        if (book == null || enabled == null || enabled.isEmpty() || nodes == null || nodes.isEmpty()
                || width <= 0 || height <= 0) return Collections.emptyList();
        return new Scan(site, book, enabled, nodes, width, height).run();
    }

    private static final class Scan {
        final String site;
        final Book book;
        final Set<String> enabled;
        final List<Node> nodes;
        final int width, height;
        final int[] children, first;
        final boolean[] nav, excluded;
        final List<Node> keep = new ArrayList<>();
        final List<Mask> masks = new ArrayList<>();
        final List<Mask> shortcuts = new ArrayList<>();
        int top, bottom;
        boolean player, search, elsewhere, notice;
        String active;

        Scan(String site, Book book, Set<String> enabled, List<Node> nodes, int width, int height) {
            this.site=site;
            this.book=book;
            this.enabled=enabled;
            this.nodes=nodes;
            this.width=width;
            this.height=height;
            this.bottom=height;
            nav=new boolean[nodes.size()];
            excluded=new boolean[nodes.size()];
            children=new int[nodes.size()];
            first=new int[nodes.size()];
            for(int i=0;i<nodes.size();i++) {
                int p=parent(i);
                if(p>=0 && children[p]++==0) first[p]=i;
            }
        }

        // A platform snapshot is parent-first. Ignore dangling or cyclic links.
        int parent(int i) {
            int p=nodes.get(i).parent;
            return p>=0 && p<i ? p : -1;
        }
        boolean visible(Node v) {
            return v.right>v.left && v.bottom>v.top && v.left<width && v.top<height && v.right>0 && v.bottom>0;
        }
        boolean bar(Node v) {
            return (v.height()<=height*.25 || v.width()<=width*.2)
                    && (NAV.contains(v.id) || v.role.endsWith("tablayout") || v.role.endsWith("bottomnavigationview"));
        }
        void boundary(Node v) {
            if(v.bottom<=height*.33) top=Math.max(top,v.bottom);
            if(v.top>=height*.67) bottom=Math.min(bottom,v.top);
        }

        boolean protectedSurface(Node v, boolean ignoreText) {
            if(v.role.endsWith("dialog") || PROTECTED_VIEWS.contains(v.id)
                    || !v.id.isEmpty() && PROTECTED_ID.matcher(v.id).find())return true;
            if(ignoreText || v.label.isEmpty())return false;
            if(PROMPTS.contains(v.label) || AD_CONTROLS.contains(v.label))return true;
            if(AD_LABEL.matcher(v.label).matches())return true;
            boolean action=v.clickable || v.role.endsWith("button");
            if(action && CONSENT_ACTIONS.contains(v.label))return true;
            // A toolbar can have a permanent, compact account shortcut.
            if(ACCOUNT_ACTIONS.contains(v.label) && (action || v.role.endsWith("heading"))) {
                if(v.top>=height*.2 || v.width()>width*.5)return true;
                keep.add(v);
            }
            return false;
        }

        List<Mask> run() {
            for (int i=0;i<nodes.size();i++) {
                Node v=nodes.get(i);
                int p=parent(i);
                boolean editing=v.role.endsWith("edittext") || v.role.endsWith("autocompletetextview");
                excluded[i]=editing || USER_TEXT.contains(v.id) || STORIES.contains(v.id) || (p>=0 && excluded[p]);
                if(!visible(v))continue;
                // The selected tab can remain visible underneath a prompt. Neither
                // its bounds nor a badge's bounds reliably describe the protected
                // surface, so leave this frame completely interactive.
                if(protectedSurface(v,excluded[i]))return Collections.emptyList();
                if(PRIVATE.contains(v.id)){
                    // A small inbox button can coexist with the home feed.
                    if(v.selected || v.height()>height*.18 || v.width()>width*.55)return Collections.emptyList();
                    excluded[i]=true;
                    keep.add(v);
                }
                if(RESULTS.contains(v.id) || editing && site.equals("youtube")
                        && v.id.equals("search_edit_text"))search=true;
                // In YouTube 21 the Home pivot stays selected in search results.
                // "results" alone is shared with the home feed and is ambiguous.
                if(site.equals("youtube")) {
                    // A standalone search_box can be a persistent Search button.
                    if(v.id.equals("search_query") || v.id.equals("search_clear"))search=true;
                    if(YOUTUBE_HISTORY.contains(v.label))notice=true;
                }
                // An app notice can replace the feed while its Home tab stays selected.
                if(v.id.equals("error_full_view") || v.id.equals("update_required")
                        || v.id.equals("title") && UPDATE_NOTICE.contains(v.label))notice=true;
                if(PLAYER.contains(v.id))player=true;
                if(bar(v)){
                    nav[i]=true;
                    boundary(v);
                    keep.add(v);
                }
                if(CHROME.contains(v.id) || editing || v.role.endsWith("toolbar")
                        || v.role.endsWith("seekbar") || v.id.equals("comments")
                        || v.id.equals("comment_section") || v.id.equals("playlist") || v.id.equals("live_chat")
                        || (v.clickable && v.top<height*.2 && TOOL_LABELS.contains(v.label))) {
                    keep.add(v);
                    if(v.top<height*.2 && v.height()<height*.2) boundary(v);
                }
                if((site.equals("instagram") || site.equals("facebook"))
                        && (STORIES.contains(v.id) || !excluded[i] && STORY_LABELS.contains(v.label))) {
                    Node row=stories(i);
                    keep.add(row);
                    // Even a single narrow "Your story" marker identifies a whole row.
                    if(row.bottom<height*.45)top=Math.max(top,row.bottom);
                }
                if(!excluded[i] && !bar(v))tab(i);
            }
            if(SAFE.equals(active))return Collections.emptyList();

            // A navigation shortcut alone is never evidence that its page is open.
            // Prefer a concrete viewer/container over estimating the content viewport.
            boolean exact=false;
            for(int i=0;i<nodes.size();i++) {
                Node v=nodes.get(i);
                String key=book.panels.get(v.id);
                if(key==null || !enabled.contains(key) || !canMask(key) || excluded[i] || !visible(v))continue;
                if(v.width()<width*.35 || v.height()<height*.08) continue;
                push(panel(key,v));
                if(key.equals(active))exact=true;
            }
            if(!exact && active!=null && enabled.contains(active) && canMask(active)) {
                Node body=viewport();
                if(body!=null)push(panel(active,body));
            }
            for(int i=0;i<nodes.size();i++) {
                Node v=nodes.get(i);
                if(!visible(v) || excluded[i] || nav[i])continue;
                String key=book.cards.get(v.id);
                boolean byId=key!=null;
                if(!byId)key=book.headings.get(v.label);
                if(key==null && search && site.equals("youtube")
                        && (v.label.equals("for you") || v.label.equals("para voce") || v.label.equals("fur dich"))) key="search";
                if(key==null || !enabled.contains(key))continue;
                if(search && !"search".equals(key) && !"shorts".equals(key))continue;
                Node block=card(i,byId);
                if(block!=null)push(new Mask(key,block.left,block.top,block.right,block.bottom));
            }
            // Small, separately identified buttons can be masked without covering
            // neighboring tabs. Keep the search/explore entry point usable.
            for(Mask shortcut : shortcuts)insert(shortcut);
            Collections.sort(masks,(a,b)->Long.compare(b.area(),a.area()));
            return masks;
        }

        Node stories(int i) {
            Node row=nodes.get(i);
            // "Your story" can be the only readable marker inside a horizontal tray.
            if(STORIES.contains(row.id) && row.width()>width*.65)return row;
            for(int p=parent(i),n=0;p>=0 && n<5;p=parent(p),n++) {
                Node v=nodes.get(p);
                if(v.height()>height*.31 || v.top<row.top-height*.12)break;
                if(visible(v) && v.width()>=row.width() && v.height()>=row.height())row=v;
                if(row.width()>width*.65)break;
            }
            return row;
        }

        void tab(int i) {
            Node text=nodes.get(i);
            String key=book.tabIds.get(text.id);
            boolean known=key!=null;
            if(!known)key=book.tabs.get(text.label);
            if(key==null)return;
            int owner=i;
            boolean selected=false, interactive=false, tab=known;
            for(int p=i,n=0;p>=0 && n<6;p=parent(p),n++) {
                Node v=nodes.get(p);
                if(bar(v)){ tab=true; break; }
                if(v.list() || v.height()>height*.2 || v.width()>width*.68)break;
                boolean action=v.clickable || v.role.endsWith("button") || v.role.endsWith(".tab");
                boolean tabItem=TABS.contains(v.id) || book.tabIds.containsKey(v.id) || v.role.endsWith(".tab");
                tab|=tabItem;
                if(visible(v) && (action || tabItem || v.selected))owner=p;
                selected|=v.selected;
                interactive|=action;
            }
            Node control=nodes.get(owner);
            boolean edge=control.top<height*.22 || control.bottom>height*.78;
            if(!tab && !(edge && (selected || interactive && hasPeer(owner))))return;
            if(control.height()>height*.2 || control.width()>width*.68)return;
            nav[i]=nav[owner]=true;
            boundary(control);
            keep.add(control);
            if(selected) {
                if(SAFE.equals(key))active=SAFE;
                else if(OTHER.equals(key))elsewhere=true;
                else if(!SAFE.equals(active))active=key;
            } else if((interactive || known) && enabled.contains(key)
                    && ("reels".equals(key) || "shorts".equals(key) || "popular".equals(key)
                    || "forYou".equals(key) || ("explore".equals(key) && site.equals("tiktok")))) {
                shortcuts.add(new Mask(key,control.left,control.top,control.right,control.bottom));
            }
        }

        boolean hasPeer(int owner) {
            int p=parent(owner);
            if(p<0 || nodes.get(p).height()>height*.2 || children[p]<2 || children[p]>9)return false;
            for(int j=first[p],n=0;j<nodes.size() && n<children[p];j++) {
                if(parent(j)!=p)continue;
                n++;
                Node peer=nodes.get(j);
                if(j!=owner && visible(peer) && book.tabs.containsKey(peer.label)
                        && (peer.selected || peer.clickable || peer.role.endsWith("button")))return true;
            }
            return false;
        }

        boolean canMask(String key) {
            if(search || notice)return false;
            if("shorts".equals(key) || "reels".equals(key))return true;
            if(player)return false;
            if(elsewhere && active==null)return false;
            return active==null || key.equals(active);
        }

        Node viewport() {
            Node best=null;
            long score=0;
            for(int i=0;i<nodes.size();i++){
                Node v=nodes.get(i);
                if(excluded[i] || nav[i] || !visible(v) || v.width()<width*.5 || v.height()<height*.2)continue;
                if(!v.list() && (parent(i)<0 || children[i]<1))continue;
                int size=Math.min(bottom,v.bottom)-Math.max(top,v.top);
                long rank=(long)size*v.width()*(v.list()?3:1);
                if(rank>score){best=v;score=rank;}
            }
            return best;
        }

        Mask panel(String key,Node body) {
            return new Mask(key,body.left,Math.max(top,body.top),body.right,Math.min(bottom,body.bottom));
        }

        Node card(int i,boolean byId) {
            Node marker=nodes.get(i);
            if(byId && (children[i]>0 || marker.height()>=height*.08))return marker;
            if(!byId && (marker.role.endsWith("button") || marker.list()))return null;
            if(marker.clickable && marker.height()>=height*.1)return marker;
            // A label can head a card, but it can also occur in ordinary text.
            // Never promote it to a whole scrolling list or a whole video player.
            Node fallback=null;
            for(int child=i,p=parent(i),n=0;p>=0 && n<5;child=p,p=parent(p),n++) {
                Node v=nodes.get(p);
                if(excluded[p] || nav[p] || parent(p)<0 || v.list() || PLAYER.contains(v.id)
                        || book.panels.containsKey(v.id) || RESULTS.contains(v.id)
                        || v.height()>height*.74)break;
                if(first[p]!=child && (!marker.role.endsWith("heading") || marker.top-v.top>height*.05))break;
                if(children[p]>=2 && v.height()>marker.height() && v.width()>=width*.22 && visible(v)) {
                    if(v.height()>=marker.height()*1.5)return v;
                    fallback=v;
                }
            }
            return byId?marker:fallback;
        }

        // Keep the largest safe contiguous piece. In particular a shelf below
        // the story tray must not disable the tray or a floating search control.
        void push(Mask candidate) {
            int l=Math.max(0,candidate.left), t=Math.max(0,candidate.top);
            int r=Math.min(width,candidate.right), b=Math.min(height,candidate.bottom);
            for(Node v:keep) {
                if(v.right<=l || v.left>=r || v.bottom<=t || v.top>=b)continue;
                int span=r-l, high=b-t;
                long below=(long)(b-v.bottom)*span, above=(long)(v.top-t)*span;
                long left=(long)(v.left-l)*high, right=(long)(r-v.right)*high;
                long area=Math.max(Math.max(below,above),Math.max(left,right));
                if(area<=0)return;
                if(area==below)t=v.bottom;
                else if(area==above)b=v.top;
                else if(area==left)r=v.left;
                else l=v.right;
            }
            insert(new Mask(candidate.key,l,t,r,b));
        }

        void insert(Mask m) {
            int l=Math.max(0,m.left), t=Math.max(0,m.top);
            int r=Math.min(width,m.right), b=Math.min(height,m.bottom);
            if(r-l<4 || b-t<4)return;
            for(int i=masks.size()-1;i>=0;i--){
                Mask other=masks.get(i);
                if(other.left<=l && other.right>=r && other.top<=t && other.bottom>=b)return;
                if(l<=other.left && r>=other.right && t<=other.top && b>=other.bottom)masks.remove(i);
            }
            masks.add(new Mask(m.key,l,t,r,b));
        }
    }
}
