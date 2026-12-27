<?php

namespace App\Http\Controllers;

use App\Models\HistoriqueAction;

use App\Models\Approbation;
use App\Models\Contrat;
use App\Models\NotificationContrat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ApprobationController extends Controller
{
    public function index(Request $request)
    {
        $contrats = Contrat::where('statut', 'EN_ATTENTE')
            ->where('id_entreprise', $request->user()->id_entreprise)
            ->orderByDesc('id_contrat')
            ->get();

        return view('approbations.index', compact('contrats'));
    }

    public function decider(int $id, Request $request)
    {
        $donnees = $request->validate([
            'decision' => ['required', 'in:APPROUVEE,REFUSEE'],
            'commentaire' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($id, $request, $donnees) {
            $contrat = Contrat::where('id_entreprise', $request->user()->id_entreprise)
                ->whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($contrat->statut === 'EN_ATTENTE', 403);

            Approbation::create([
                'decision' => $donnees['decision'],
                'commentaire' => $donnees['commentaire'] ?? null,
                'date_decision' => now(),
                'id_contrat' => $contrat->id_contrat,
                'id_utilisateur' => $request->user()->id_utilisateur,
            ]);

            $contrat->statut = $donnees['decision'] === 'APPROUVEE'
                ? 'ACCEPTE'
                : 'REFUSE';

            $contrat->save();

            HistoriqueAction::noter('DECISION_CONTRAT', 'contrat', $contrat->id_contrat, $donnees['decision'] . ' : ' . $contrat->reference);

            // Prévenir le créateur du contrat
            NotificationContrat::decision($contrat, $donnees['decision'], $donnees['commentaire'] ?? null);
        });

        return redirect()
            ->route('approbations.index')
            ->with('success', 'Décision enregistrée.');
    }
}
?>
