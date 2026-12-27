<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Modifier un contrat</title>
</head>
<body>
    <h1>Modifier un contrat</h1>

    @if ($errors->any())
        <ul>
            @foreach ($errors->all() as $erreur)
                <li>{{ $erreur }}</li>
            @endforeach
        </ul>
    @endif

    <form action="{{ route('contrats.update', $contrat->id_contrat) }}" method="POST">
        @csrf
        @method('PUT')

        <label>Référence :</label>
        <input type="text" name="reference"
               value="{{ old('reference', $contrat->reference) }}" required>
        <br><br>

        <label>Titre :</label>
        <input type="text" name="titre"
               value="{{ old('titre', $contrat->titre) }}" required>
        <br><br>

        <label>Description :</label>
        <textarea name="description">{{ old('description', $contrat->description) }}</textarea>
        <br><br>

        <label>Date de début :</label>
        <input type="date" name="date_debut"
               value="{{ old('date_debut', $contrat->date_debut) }}" required>
        <br><br>

        <label>Date de fin :</label>
        <input type="date" name="date_fin"
               value="{{ old('date_fin', $contrat->date_fin) }}" required>
        <br><br>

        <label>Montant :</label>
        <input type="number" name="montant" min="0" step="0.01"
               value="{{ old('montant', $contrat->montant) }}" required>
        <br><br>

        <label>Type de contrat :</label>
        <select name="id_type" required>
            <option value="">-- Choisir un type --</option>
            @foreach ($types as $type)
                <option value="{{ $type->id_type }}"
                    @selected(old('id_type', $contrat->id_type) == $type->id_type)>
                    {{ $type->nom_type }}
                </option>
            @endforeach
        </select>
        <br><br>

        <button type="submit">Enregistrer les modifications</button>
    </form>

    <p><a href="{{ route('contrats.index') }}">Retour à la liste</a></p>
</body>
</html>