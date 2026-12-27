<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @include('partials.head')
    <title>Planning des tâches</title>
    @vite(['resources/css/app.css', 'resources/js/taches.jsx'])
</head>
<body>
    <script>
        window.taches = @js($taches);
        window.membresTaches = @js($membres);
        window.contratsTaches = @js($contrats);
        window.erreursTaches = @js($errors->all());
        window.messageTaches = @js(session('success'));
    </script>
    <div id="tasks-app"></div>
</body>
</html>
