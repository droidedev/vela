package app.vela.focus;

import java.util.Arrays;

final class Catalog {
    static final class Filter {
        final String key, title, detail;
        Filter(String key, String title, String detail) {
            this.key = key; this.title = title; this.detail = detail;
        }
    }
    static final class Site {
        final String key, title, keep;
        final String[] packages;
        final int icon;
        final Filter[] filters;
        Site(String key, String title, int icon, String packages, String keep, Filter... filters) {
            this.key = key; this.title = title; this.icon = icon;
            this.packages = packages.split(",");
            this.keep = keep; this.filters = filters;
        }
        String label(String key) {
            for (Filter f: filters) if (f.key.equals(key)) return f.title;
            return "Modo Foco";
        }
    }
    static final Site[] ALL = {
        new Site("instagram", "Instagram", R.drawable.app_instagram, "com.instagram.android",
            "Continue vendo Stories, conversando por mensagem e visitando perfis.",
            new Filter("reels", "Reels", "Atalhos e vídeos na aba de Reels"),
            new Filter("explore", "Explorar", "Grade de recomendações na busca"),
            new Filter("suggestions", "Sugestões", "Posts e contas sugeridas"),
            new Filter("feed", "Feed inicial", "Publicações abaixo dos Stories")),
        new Site("youtube", "YouTube", R.drawable.app_youtube, "com.google.android.youtube",
            "A busca, as inscrições e os vídeos que você escolher continuam disponíveis.",
            new Filter("shorts", "Shorts", "Atalhos, prateleiras e vídeos curtos"),
            new Filter("home", "Página inicial", "Recomendações do início"),
            new Filter("related", "Vídeos relacionados", "Sugestões abaixo do vídeo"),
            new Filter("endscreen", "Tela final", "Miniaturas no fim do vídeo"),
            new Filter("search", "Sugestões na busca", "Recomendações entre os resultados")),
        new Site("tiktok", "TikTok", R.drawable.app_tiktok, "com.zhiliaoapp.musically,com.ss.android.ugc.trill",
            "Use a aba Seguindo, as mensagens e os perfis que você escolher.",
            new Filter("forYou", "Para você", "Vídeos recomendados na aba Para você"),
            new Filter("explore", "Explorar", "Descobertas e recomendações"),
            new Filter("suggestions", "Contas sugeridas", "Perfis recomendados pelo TikTok")),
        new Site("x", "X", R.drawable.app_x, "com.twitter.android",
            "Continue lendo publicações de quem você segue e usando a busca.",
            new Filter("forYou", "Para você", "Publicações da aba Para você"),
            new Filter("trends", "Assuntos do momento", "Listas de tendências"),
            new Filter("suggestions", "Quem seguir", "Recomendações de contas"),
            new Filter("explore", "Explorar", "Destaques e notícias recomendadas")),
        new Site("facebook", "Facebook", R.drawable.app_facebook, "com.facebook.katana",
            "Stories, perfis, grupos e conversas seguem disponíveis.",
            new Filter("reels", "Reels", "Atalhos e vídeos na aba de Reels"),
            new Filter("suggestions", "Sugestões", "Pessoas, posts e páginas sugeridas"),
            new Filter("feed", "Feed inicial", "Publicações da página inicial")),
        new Site("reddit", "Reddit", R.drawable.app_reddit, "com.reddit.frontpage",
            "Continue entrando nas suas comunidades, buscando e conversando.",
            new Filter("popular", "Popular e Todos", "Publicações em Popular e r/all"),
            new Filter("suggestions", "Comunidades sugeridas", "Recomendações do Reddit"),
            new Filter("feed", "Feed inicial", "Publicações na página inicial"))
    };
    static Site byPackage(String pkg) {
        for (Site site: ALL) if (Arrays.asList(site.packages).contains(pkg)) return site;
        return null;
    }
    static Site byKey(String key) {
        for (Site site: ALL) if (site.key.equals(key)) return site;
        return null;
    }
    private Catalog() {}
}
