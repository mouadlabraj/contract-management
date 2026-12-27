@viteReactRefresh
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">
<script>
    // Applique langue / sens / thème avant le premier rendu (évite le flash)
    (function () {
        try {
            var l = localStorage.getItem('contrats.lang') || 'fr';
            var t = localStorage.getItem('contrats.theme') ||
                (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
            var d = document.documentElement;
            d.lang = l; d.dir = l === 'ar' ? 'rtl' : 'ltr'; d.dataset.theme = t;
        } catch (e) {}
    })();
</script>
@auth
<script>
    window.appUser = @js([
        'id' => auth()->user()->id_utilisateur,
        'role' => (int) auth()->user()->id_role,
        'nom' => auth()->user()->nom,
        'prenom' => auth()->user()->prenom,
    ]);
</script>
@endauth
