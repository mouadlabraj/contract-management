<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @include('partials.head')
    <title>Modifier le contrat</title>

    @vite(['resources/css/app.css', 'resources/js/contrat-edit.jsx'])
</head>
<body>
    <script>
        window.contrat = @js($contrat);
        window.typesContrat = @js($types);
        window.clients = @js($clients);
        window.erreursContrat = @js($errors->toArray());
        window.valeursAnciennes = @js(old());
    </script>

    <div id="edit-contract-app"></div>
</body>
</html>
