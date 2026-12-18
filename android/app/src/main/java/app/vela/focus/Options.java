package app.vela.focus;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import java.util.HashSet;
import java.util.Set;

final class Options {
    final SharedPreferences prefs;
    private final Context context;

    Options(Context context) {
        this.context = context;
        prefs = context.getSharedPreferences("vela", Context.MODE_PRIVATE);
    }
    boolean consent() { return prefs.getBoolean("local_access_v1", false); }
    boolean focus() { return prefs.getBoolean("focus", true); }
    boolean active() { return consent() && focus(); }
    void consent(boolean value) {
        prefs.edit().putBoolean("local_access_v1", value).putBoolean("focus", value).apply();
    }
    void focus(boolean value) { prefs.edit().putBoolean("focus", value).apply(); }
    boolean dark() {
        int mode = context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return prefs.getBoolean("night", mode == Configuration.UI_MODE_NIGHT_YES);
    }
    void dark(boolean value) { prefs.edit().putBoolean("night", value).apply(); }
    void systemTheme() { prefs.edit().remove("night").apply(); }

    boolean enabled(Catalog.Site app) {
        return prefs.getBoolean(app.key, app.key.equals("instagram") || app.key.equals("youtube"));
    }
    boolean selected(Catalog.Site app, Catalog.Filter filter) {
        return prefs.getBoolean(app.key+"."+filter.key, !filter.key.equals("feed"));
    }
    Set<String> selected(Catalog.Site app) {
        Set<String> enabled = new HashSet<>();
        for (Catalog.Filter f : app.filters) if (selected(app, f)) enabled.add(f.key);
        return enabled;
    }
    void enable(Catalog.Site app, boolean value) {
        if (value && selected(app).isEmpty()) {
            selectAll(app, true);
            return;
        }
        prefs.edit().putBoolean(app.key, value).apply();
    }
    void set(Catalog.Site app, Catalog.Filter f, boolean value) {
        SharedPreferences.Editor change = prefs.edit();
        if (!enabled(app) && value) {
            for (Catalog.Filter other: app.filters) change.putBoolean(app.key+"."+other.key, false);
        }
        change.putBoolean(app.key+"."+f.key, value);
        if (value || selected(app).size() == 1) change.putBoolean(app.key, value);
        change.apply();
    }
    void selectAll(Catalog.Site app, boolean value) {
        SharedPreferences.Editor change = prefs.edit().putBoolean(app.key, value);
        for (Catalog.Filter f: app.filters) change.putBoolean(app.key+"."+f.key, value);
        change.apply();
    }
    int count(Catalog.Site app) { return enabled(app) ? selected(app).size() : 0; }
    int count() {
        int count = 0;
        for (Catalog.Site app: Catalog.ALL) count += count(app);
        return count;
    }
    int appCount() {
        int count = 0;
        for (Catalog.Site app: Catalog.ALL) if (count(app) > 0) count++;
        return count;
    }
    void reset() {
        SharedPreferences.Editor changes = prefs.edit();
        for (Catalog.Site site: Catalog.ALL) {
            changes.remove(site.key);
            for (Catalog.Filter f: site.filters) changes.remove(site.key+"."+f.key);
        }
        changes.apply();
    }
}
