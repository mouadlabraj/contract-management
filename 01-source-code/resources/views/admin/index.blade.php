<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @include('partials.head')
    <title>Administration</title>

    @vite(['resources/css/app.css', 'resources/js/admin.jsx'])
</head>
<body>
    <script>
        window.utilisateurs = @js($utilisateurs);
        window.roles = @js($roles);
        window.typesContrat = @js($types);
        window.clients = @js($clients);
        window.contratsAdmin = @js($contrats);
        window.erreursAdmin = @js($errors->all());
        window.messageAdmin = @js(session('success'));
    </script>

    <div id="admin-app"></div>
</body>
</html>
