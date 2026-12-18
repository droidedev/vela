package app.vela.focus;

import java.util.List;

final class BuildTargets {
    static final String FIXTURE = "app.vela.fixture";
    static boolean fixture(String pkg) { return FIXTURE.equals(pkg); }
    static void extraPackages(List<String> names) { names.add(FIXTURE); }
}
