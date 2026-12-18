package app.vela.fixture;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import static android.view.ViewGroup.LayoutParams.MATCH_PARENT;
import static android.view.ViewGroup.LayoutParams.WRAP_CONTENT;

/**
 * An isolated app for exercising the Android accessibility boundary with synthetic
 * UI trees and real taps. There is no dependency on the product's matching code.
 *
 * adb shell am start -W -n app.vela.fixture/.FixtureActivity --es site instagram --es filter reels
 * Optional string extras: safe=true, ids=false, lang=en|de|pt, report=true, run=12 hex digits.
 * The safe case quotes the trigger in an ordinary conversation. Disabling semantic
 * resource IDs keeps the fixture_* selectors, but forces matching from UI structure.
 */
public final class FixtureActivity extends Activity {
    private static final String TAG = "VelaFixture";
    private static final int PAPER = 0xfff6f9fc, INK = 0xff143c54, BLUE = 0xff205e84;
    private static final int SAFE = 0xffc7ecdc, SURFACE = 0xffd7ecff, TARGET = 0xfff5d6af;

    private static final String HOME = "Início|Home|Startseite";
    private static final String EXPLORE = "Explorar|Explore|Entdecken";
    private static final String FOR_YOU = "Para você|For you|Für dich";
    private static final String FOLLOWING = "Seguindo|Following|Folge ich";
    private static final String PROFILE = "Perfil|Profile|Profil";
    private static final String POPULAR = "Popular|Popular|Beliebt";
    private static final String SUGGESTED = "Sugestões para você|Suggested for you|Vorschläge für dich";
    private static final String MESSAGES = "Mensagens|Messages|Nachrichten";
    private static final String COMMENTS = "Comentários|Comments|Kommentare";

    private enum Layout { PAGE, CARD, END_SCREEN }

    private static final class Sample {
        final String site, key, heading;
        final int containerId;
        final Layout layout;

        Sample(String site, String key, int containerId, String heading, Layout layout) {
            this.site = site;
            this.key = key;
            this.containerId = containerId;
            this.heading = heading;
            this.layout = layout;
        }
    }

    private static final Sample[] SAMPLES = {
        new Sample("instagram", "reels", R.id.reels_viewer, "Reels", Layout.PAGE),
        new Sample("instagram", "explore", R.id.explore_grid, EXPLORE, Layout.PAGE),
        new Sample("instagram", "suggestions", R.id.suggested_posts, SUGGESTED, Layout.CARD),
        new Sample("instagram", "feed", R.id.home_feed, HOME, Layout.PAGE),
        new Sample("youtube", "shorts", R.id.shorts_player, "Shorts", Layout.PAGE),
        new Sample("youtube", "home", R.id.home_feed, HOME, Layout.PAGE),
        new Sample("youtube", "related", R.id.related_videos,
                "Vídeos relacionados|Related videos|Ähnliche Videos", Layout.CARD),
        new Sample("youtube", "endscreen", R.id.end_screen,
                "Tela final|End screen|Abspann", Layout.END_SCREEN),
        new Sample("youtube", "search", R.id.extra_search_suggestions,
                "As pessoas também assistiram|People also watched|Andere Nutzer sahen auch", Layout.CARD),
        new Sample("tiktok", "forYou", R.id.for_you_feed, FOR_YOU, Layout.PAGE),
        new Sample("tiktok", "explore", R.id.explore_grid, EXPLORE, Layout.PAGE),
        new Sample("tiktok", "suggestions", R.id.suggested_accounts,
                "Contas sugeridas|Suggested accounts|Vorgeschlagene Konten", Layout.CARD),
        new Sample("x", "forYou", R.id.for_you_feed, FOR_YOU, Layout.PAGE),
        new Sample("x", "trends", R.id.trending_topics, "Assuntos do momento|Trending|Trends", Layout.CARD),
        new Sample("x", "suggestions", R.id.who_to_follow, "Quem seguir|Who to follow|Wem folgen", Layout.CARD),
        new Sample("x", "explore", R.id.explore_grid, EXPLORE, Layout.PAGE),
        new Sample("facebook", "reels", R.id.reels_viewer, "Reels", Layout.PAGE),
        new Sample("facebook", "suggestions", R.id.suggested_posts, SUGGESTED, Layout.CARD),
        new Sample("facebook", "feed", R.id.home_feed, HOME, Layout.PAGE),
        new Sample("reddit", "popular", R.id.popular_feed, POPULAR, Layout.PAGE),
        new Sample("reddit", "suggestions", R.id.community_suggestions,
                "Comunidades recomendadas|Recommended communities|Empfohlene Communitys", Layout.CARD),
        new Sample("reddit", "feed", R.id.home_feed, HOME, Layout.PAGE)
    };

    private Sample sample;
    private boolean safe, semanticIds, reporting;
    private String run;
    private int language, targetTaps, controlTaps;
    private TextView status;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        show(getIntent());
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        show(intent);
    }

    private void show(Intent intent) {
        String site = intent.getStringExtra("site");
        String key = intent.getStringExtra("filter");
        if (site == null) site = "instagram";
        sample = null;
        for (Sample entry : SAMPLES) {
            if (entry.site.equals(site) && (key == null || entry.key.equals(key))) {
                sample = entry;
                break;
            }
        }
        if (sample == null) {
            Log.e(TAG, "Unknown fixture. Pass a valid site and filter.");
            finish();
            return;
        }
        safe = "true".equals(intent.getStringExtra("safe"));
        semanticIds = !"false".equals(intent.getStringExtra("ids"));
        reporting = "true".equals(intent.getStringExtra("report"));
        String token = intent.getStringExtra("run");
        run = token != null && token.matches("[0-9a-f]{12}") ? token : "manual";
        String lang = intent.getStringExtra("lang");
        language = "de".equals(lang) ? 2 : "en".equals(lang) ? 1 : 0;
        targetTaps = controlTaps = 0;
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(PAPER);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else {
                view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        LinearLayout page = group(View.NO_ID, false);
        root.addView(page, MATCH_PARENT, MATCH_PARENT);
        page.addView(toolbar(), MATCH_PARENT, dp(68));
        boolean tabsAtTop = site.equals("tiktok") || site.equals("x");
        if (tabsAtTop) page.addView(tabs(true), MATCH_PARENT, dp(52));

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        LinearLayout stream = group(View.NO_ID, false);
        scroll.addView(stream, MATCH_PARENT, WRAP_CONTENT);
        page.addView(scroll, remaining(1));
        if (!tabsAtTop) page.addView(tabs(false), MATCH_PARENT, dp(60));

        if (safe) {
            boolean comment = site.equals("youtube");
            LinearLayout thread = group(comment ? R.id.comment_section : R.id.direct_thread, false);
            stream.addView(thread, remaining(1));
            thread.setGravity(Gravity.CENTER);
            thread.setBackgroundColor(SAFE);
            thread.addView(heading(comment ? COMMENTS : MESSAGES));
            TextView message = label(sample.heading, 18);
            if (comment && semanticIds) message.setId(R.id.comment_text);
            thread.addView(message, MATCH_PARENT, dp(80));
            thread.addView(target());
        } else {
            // These buttons are intentionally outside the blocked section.
            boolean stories = (site.equals("instagram") || site.equals("facebook")) &&
                    (keyIs("feed") || keyIs("suggestions"));
            if (stories) stream.addView(stories(), MATCH_PARENT, dp(68));
            if (sample.layout == Layout.PAGE) {
                stream.addView(section(), remaining(1));
            } else if (sample.layout == Layout.END_SCREEN) {
                LinearLayout player = group(R.id.player_view, false);
                player.addView(allowedMedia(), remaining(1));
                player.addView(section(), remaining(1));
                stream.addView(player, remaining(2));
                stream.addView(neighbor(), remaining(1));
            } else {
                if (!stories) {
                    if (keyIs("related")) {
                        LinearLayout player = group(R.id.player_view, false);
                        player.addView(allowedMedia(), MATCH_PARENT, MATCH_PARENT);
                        stream.addView(player, remaining(1));
                    } else {
                        stream.addView(allowedMedia(), remaining(1));
                    }
                }
                stream.addView(section(), remaining(1.3f));
                stream.addView(neighbor(), remaining(1));
            }
        }
        if (reporting) root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            if (v.isAttachedToWindow()) {
                Log.i(TAG, "coords target=" + center(root, R.id.fixture_target)
                        + " safe=" + center(root, R.id.fixture_safe)
                        + " story=" + center(root, R.id.fixture_story)
                        + " neighbor=" + center(root, R.id.fixture_neighbor) + " run=" + run);
            }
        });
        setContentView(root);
        root.requestApplyInsets();
        report("init");
    }

    private boolean keyIs(String value) {
        return sample.key.equals(value);
    }

    private LinearLayout toolbar() {
        LinearLayout header = group(R.id.toolbar, true);
        LinearLayout labels = group(View.NO_ID, false);
        TextView site = label(sample.site, 17);
        site.setId(R.id.fixture_site);
        site.setTypeface(Typeface.DEFAULT_BOLD);
        labels.addView(site, MATCH_PARENT, dp(34));
        status = label("", 13);
        status.setId(R.id.fixture_status);
        labels.addView(status, MATCH_PARENT, dp(30));
        header.addView(labels, new LinearLayout.LayoutParams(0, MATCH_PARENT, 1));
        Button safeButton = button("Buscar|Search|Suchen", SAFE, R.id.fixture_safe);
        if (semanticIds) {
            LinearLayout search = group(R.id.search_box, false);
            search.addView(safeButton, MATCH_PARENT, MATCH_PARENT);
            header.addView(search, dp(106), MATCH_PARENT);
        } else {
            header.addView(safeButton, dp(106), MATCH_PARENT);
        }
        return header;
    }

    private LinearLayout tabs(boolean top) {
        String[] names;
        String selected = sample.layout == Layout.PAGE ? sample.heading : "";
        if (safe) {
            selected = sample.site.equals("youtube") ? COMMENTS : MESSAGES;
            names = new String[]{PROFILE, selected};
        } else {
            names = switch (sample.site) {
                case "instagram" -> new String[]{HOME, EXPLORE, "Reels", PROFILE};
                case "youtube" -> new String[]{HOME, "Shorts", "Inscrições|Subscriptions|Abos"};
                case "facebook" -> new String[]{HOME, "Reels", "Grupos|Groups|Gruppen", PROFILE};
                case "reddit" -> new String[]{HOME, POPULAR, "Tudo|All|Alle", PROFILE};
                default -> new String[]{FOLLOWING, FOR_YOU, EXPLORE};
            };
        }
        LinearLayout nav = group(top ? R.id.top_tabs : R.id.bottom_navigation, true);
        for (String name : names) {
            boolean active = name.equals(selected);
            Button tab = button(name, active ? BLUE : PAPER, View.NO_ID);
            tab.setSelected(active);
            if (active) tab.setTextColor(0xffffffff);
            nav.addView(tab, new LinearLayout.LayoutParams(0, MATCH_PARENT, 1));
        }
        return nav;
    }

    private LinearLayout stories() {
        LinearLayout tray = group(R.id.stories_tray, true);
        tray.addView(button("Stories", SAFE, R.id.fixture_story), new LinearLayout.LayoutParams(0, MATCH_PARENT, 1));
        tray.addView(button("Luiza", SAFE, View.NO_ID), new LinearLayout.LayoutParams(0, MATCH_PARENT, 1));
        tray.addView(button("Matias", SAFE, View.NO_ID), new LinearLayout.LayoutParams(0, MATCH_PARENT, 1));
        return tray;
    }

    private LinearLayout section() {
        LinearLayout card = group(sample.containerId, false);
        card.setBackgroundColor(TARGET);
        card.setGravity(Gravity.CENTER);
        String title = sample.layout == Layout.PAGE ? "Amanhecer no lago|Sunrise on the lake|Sonnenaufgang am See" : sample.heading;
        card.addView(heading(title));
        card.addView(target());
        return card;
    }

    private Button target() {
        Button target = button("Abrir conteúdo|Open content|Inhalt öffnen", safe ? PAPER : 0xffffeeda, R.id.fixture_target);
        target.setLayoutParams(new LinearLayout.LayoutParams(MATCH_PARENT, dp(66)));
        return target;
    }

    private Button allowedMedia() {
        String title = keyIs("search") ? "Resultado da busca|Search result|Suchergebnis"
                : sample.site.equals("youtube") ? "Reproduzir|Play|Wiedergabe"
                : "Pessoas que sigo|People I follow|Meine Kontakte";
        return button(title, SURFACE, View.NO_ID);
    }

    private Button neighbor() {
        String title = sample.site.equals("youtube") && !keyIs("search") ? COMMENTS
                : "Publicação de Marina|Post by Marina|Beitrag von Marina";
        return button(title, SAFE, R.id.fixture_neighbor);
    }

    private LinearLayout group(int id, boolean horizontal) {
        LinearLayout group = new LinearLayout(this);
        group.setOrientation(horizontal ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
        if (id != View.NO_ID) {
            if (semanticIds) group.setId(id);
            group.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);
        }
        return group;
    }

    private TextView label(String words, int sp) {
        TextView view = new TextView(this);
        view.setText(translate(words));
        view.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        view.setGravity(Gravity.CENTER);
        view.setTextColor(INK);
        return view;
    }

    private TextView heading(String words) {
        TextView view = label(words, 17);
        view.setTypeface(Typeface.DEFAULT_BOLD);
        view.setLayoutParams(new LinearLayout.LayoutParams(MATCH_PARENT, dp(50)));
        if (Build.VERSION.SDK_INT >= 28) view.setAccessibilityHeading(true);
        return view;
    }

    private String translate(String words) {
        String[] options = words.split("[|]");
        return options.length == 1 ? words : options[language];
    }

    private Button button(String words, int background, int id) {
        Button view = new Button(this);
        view.setId(id);
        view.setAllCaps(false);
        view.setText(translate(words));
        view.setTextColor(INK);
        view.setBackgroundColor(background);
        view.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        view.setPadding(dp(3), 0, dp(3), 0);
        view.setOnClickListener(v -> {
            if (id == R.id.fixture_target) targetTaps++;
            else controlTaps++;
            report(id == R.id.fixture_target ? "target" : id == R.id.fixture_safe ? "safe"
                    : id == R.id.fixture_story ? "story" : id == R.id.fixture_neighbor ? "neighbor" : "other");
        });
        return view;
    }

    // Only the four fixed buttons in this test process ever report coordinates.
    private static String center(View root, int id) {
        View view = root.findViewById(id);
        if (view == null || !view.isShown() || view.getWidth() == 0 || view.getHeight() == 0) return "0,0";
        int[] point = new int[2];
        view.getLocationOnScreen(point);
        return (point[0] + view.getWidth() / 2) + "," + (point[1] + view.getHeight() / 2);
    }

    private void report(String action) {
        String text = "target=" + targetTaps + " control=" + controlTaps;
        status.setText(text);
        Log.i(TAG, "site=" + sample.site + " filter=" + sample.key + " safe=" + safe + " " + text
                + (reporting ? " run=" + run + " action=" + action : ""));
    }

    private static LinearLayout.LayoutParams remaining(float weight) {
        return new LinearLayout.LayoutParams(MATCH_PARENT, 0, weight);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
