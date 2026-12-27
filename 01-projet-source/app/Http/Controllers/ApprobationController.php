<?php

namespace App\Http\Controllers;
use App\Models\HistoriqueAction;
use App\Models\NotificationContrat;
use App\Models\Approbation;
use App\Models\Contrat;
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
            $contrat = Contrat::where('id_contrat', $id)
                ->where('id_entreprise', $request->user()->id_entreprise)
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

            $decisionTexte = $donnees['decision'] === 'APPROUVEE'
                ? 'accepté'
                : 'refusé';

            HistoriqueAction::create([
                'id_utilisateur' => $request->user()->id_utilisateur,
                'action' => $donnees['decision'] === 'APPROUVEE'
                    ? 'CONTRAT_ACCEPTE'
                    : 'CONTRAT_REFUSE',
                'type_entite' => 'contrat',
                'id_entite' => $contrat->id_contrat,
                'details' => 'Contrat ' . $contrat->reference . ' : ' . $decisionTexte,
            ]);

            $message = 'Le contrat ' . $contrat->reference . ' a été ' . $decisionTexte . '.';
            if (!empty($donnees['commentaire'])) {
                $message .= ' Commentaire : ' . $donnees['commentaire'];
            }

            NotificationContrat::create([
                'type' => 'CONTRAT_DECISION',
                'message' => $message,
                'lu' => false,
                'id_contrat' => $contrat->id_contrat,
                'id_utilisateur' => $contrat->id_utilisateur,
            ]);
        });
        return redirect()
            ->route('contrats.index')
            ->with('success', 'Décision enregistrée.');
    }
}
?>
