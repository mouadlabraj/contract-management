<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    @include('partials.head')
    <title>Connexion</title>

    @vite(['resources/css/app.css', 'resources/js/login.jsx'])
</head>
<body>
    <div
        id="app"
        data-errors="{{ json_encode($errors->all()) }}"
        data-old-email="{{ old('email') }}"
    ></div>
</body>
</html>