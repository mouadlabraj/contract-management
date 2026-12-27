<?php

namespace App\Http\Controllers;

use App\Models\HistoriqueAction;

use App\Models\Contrat;
use App\Models\DocumentContrat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
class DocumentContratController extends Controller
{
    public function store(Request $request, int $id)
    {
        $request->validate([
            'fichier' => [
                'required',
                'file',
                'mimes:pdf,doc,docx,png,jpg,jpeg',
                'max:10240',
            ],
        ]);

        $utilisateur = $request->user();

        $contrat = Contrat::where('id_contrat', $id)
            ->where('id_utilisateur', $utilisateur->id_utilisateur)
            ->firstOrFail();

        if ($contrat->statut !== 'BROUILLON') {
            return response()->json([
                'message' => 'Les fichiers peuvent être ajoutés uniquement à un contrat brouillon.',
            ], 403);
        }

        $fichier = $request->file('fichier');

        $chemin = $fichier->store("contrats/{$id}", 'local');

        $document = DocumentContrat::create([
            'nom_original' => $fichier->getClientOriginalName(),
            'chemin' => $chemin,
            'type_mime' => $fichier->getMimeType(),
            'taille' => $fichier->getSize(),
            'id_contrat' => $contrat->id_contrat,
            'id_utilisateur' => $utilisateur->id_utilisateur,
        ]);

        HistoriqueAction::noter('AJOUT_DOCUMENT', 'contrat', $contrat->id_contrat, 'Document ' . $document->nom_original);

        return response()->json([
            'message' => 'Fichier ajouté avec succès.',
            'document' => $document,
        ], 201);
    }
    public function download(Request $request, int $id, int $documentId)
{
    $document = DocumentContrat::with('contrat')
        ->where('id', $documentId)
        ->where('id_contrat', $id)
        ->firstOrFail();

    $user = $request->user();
    $contrat = $document->contrat;

    $this->authorizeContractRead($user, $contrat);

    abort_unless(Storage::disk('local')->exists($document->chemin), 404);

    return Storage::disk('local')->download(
        $document->chemin,
        $document->nom_original
    );
}
public function index(Request $request, int $id)
{
    $contrat = Contrat::where('id_contrat', $id)->firstOrFail();
    $user = $request->user();

    $this->authorizeContractRead($user, $contrat);

    return response()->json(
        $contrat->documents()->get(['id', 'nom_original'])
    );
}

private function authorizeContractRead($user, Contrat $contrat): void
{
    abort_if((int) $user->id_entreprise !== (int) $contrat->id_entreprise, 403);

    if ((int) $user->id_role === 1) {
        abort_unless((int) $contrat->id_client === (int) $user->id_utilisateur, 403);
    } elseif ((int) $user->id_role === 2) {
        abort_unless((int) $contrat->id_utilisateur === (int) $user->id_utilisateur, 403);
    } else {
        abort_unless(in_array((int) $user->id_role, [3, 4], true), 403);
    }
}
}
