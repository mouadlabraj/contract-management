<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Liste des contrats</title>

    @vite(['resources/css/app.css', 'resources/js/contrats.jsx'])
</head>
<body>
    <script>
        window.contrats = @js($contrats);
        window.utilisateurId = @js(auth()->user()->id_utilisateur);
        window.roleId = @js(auth()->user()->id_role);
        window.peutCreerContrat = @js((bool) auth()->user()->peut_creer_contrat);
    </script>

    <div id="contrats-app"></div>
</body>
</html>
