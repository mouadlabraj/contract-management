<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @include('partials.head')
    <title>Contrats à approuver</title>

    @vite(['resources/css/app.css', 'resources/js/approbations.jsx'])
</head>
<body>
    <script>
        window.contratsAValider = @js($contrats);
        window.erreursApprobation = @js($errors->all());
        window.messageSucces = @js(session('success'));
        window.ancienCommentaire = @js(old('commentaire', ''));
    </script>

    <div id="approbations-app"></div>
</body>
</html>