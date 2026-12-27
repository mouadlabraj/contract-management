<?php

namespace App\Http\Controllers;
use App\Models\HistoriqueAction;
use App\Models\NotificationContrat;
use App\Models\Contrat;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ContratController extends Controller
{
    public function index(Request $request)
    {
        $utilisateur = $request->user();
        $requete = Contrat::query()
            ->where('id_entreprise', $utilisateur->id_entreprise);

        // Employees see only the contracts assigned to them. Responsible and
        // admin users can see their own company's contracts.
        if ((int) $utilisateur->id_role === 2) {
            $requete->where(function ($sousRequete) use ($utilisateur) {
                $sousRequete->where('id_utilisateur', $utilisateur->id_utilisateur);
                if ((bool) $utilisateur->peut_creer_contrat) {
                    $sousRequete->orWhere('id_createur', $utilisateur->id_utilisateur);
                }
            });
        }

        $contrats = $requete->orderByDesc('id_contrat')->get();

        return view('contrats.index', compact('contrats'));
    }

    public function create(Request $request)
    {
        $this->verifierDroitCreation($request);

        $types = DB::table('type_contrat')
            ->where('actif', 1)
            ->orderBy('nom_type')
            ->get();

        $utilisateurs = DB::table('utilisateur')
            ->where('id_entreprise', $request->user()->id_entreprise)
            ->where('id_role', 2)
            ->where('actif', 1)
            ->orderBy('nom')
            ->get(['id_utilisateur', 'nom', 'prenom', 'email']);

        return view('contrats.create', compact('types', 'utilisateurs'));
    }

    public function store(Request $request)
    {
        $this->verifierDroitCreation($request);

        $donnees = $request->validate([
            'reference'   => ['required', 'string', 'max:50', 'unique:contrat,reference'],
            'titre'       => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'date_debut'  => ['required', 'date'],
            'date_fin'    => ['required', 'date', 'after_or_equal:date_debut'],
            'montant'     => ['required', 'numeric', 'min:0'],
            'id_type'     => ['required', 'integer', 'exists:type_contrat,id_type'],
            'id_utilisateur' => ['required', 'integer', 'exists:utilisateur,id_utilisateur'],
        ]);

        $utilisateur = $request->user();

        $employeAssigne = DB::table('utilisateur')
            ->where('id_utilisateur', $donnees['id_utilisateur'])
            ->where('id_entreprise', $utilisateur->id_entreprise)
            ->where('id_role', 2)
            ->where('actif', 1)
            ->first();
        abort_unless($employeAssigne, 422);

        abort_unless($utilisateur->id_entreprise, 403);

        $contrat = new Contrat($donnees);
        $contrat->id_utilisateur = $employeAssigne->id_utilisateur;
        $contrat->id_createur = $utilisateur->id_utilisateur;
        $contrat->id_entreprise = $utilisateur->id_entreprise;
        $contrat->statut = 'BROUILLON';
        $contrat->date_creation = now();
        $contrat->save();
HistoriqueAction::create([
    'id_utilisateur' => $request->user()->id_utilisateur,
    'action' => 'CREATION_CONTRAT',
    'type_entite' => 'contrat',
    'id_entite' => $contrat->id_contrat,
    'details' => 'Création du contrat ' . $contrat->reference
        . ' pour l’utilisateur ' . $employeAssigne->email,
]);
        return redirect()
            ->route('contrats.index')
            ->with('success', 'Contrat ajouté avec succès.');
    }

    public function edit(Request $request, int $id)
    {
        $contrat = Contrat::findOrFail($id);
        $this->verifierModifiable($contrat, $request);

        $types = DB::table('type_contrat')
            ->where('actif', 1)
            ->orderBy('nom_type')
            ->get();

        return view('contrats.edit', compact('contrat', 'types'));
    }

    public function update(Request $request, int $id)
    {
        $contrat = Contrat::findOrFail($id);
        $this->verifierModifiable($contrat, $request);

        $donnees = $request->validate([
            'reference' => [
                'required',
                'string',
                'max:50',
                Rule::unique('contrat', 'reference')
                    ->ignore($contrat->id_contrat, 'id_contrat'),
            ],
            'titre'       => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'date_debut'  => ['required', 'date'],
            'date_fin'    => ['required', 'date', 'after_or_equal:date_debut'],
            'montant'     => ['required', 'numeric', 'min:0'],
            'id_type'     => ['required', 'integer', 'exists:type_contrat,id_type'],
        ]);

        $contrat->fill($donnees);
        $contrat->save();
HistoriqueAction::create([
    'id_utilisateur' => $request->user()->id_utilisateur,
    'action' => 'MODIFICATION_CONTRAT',
    'type_entite' => 'contrat',
    'id_entite' => $contrat->id_contrat,
    'details' => 'Modification du contrat ' . $contrat->reference,
]);
        return redirect()
            ->route('contrats.index')
            ->with('success', 'Contrat modifié avec succès.');
    }

    public function destroy(Request $request, int $id)
    {
        $contrat = Contrat::findOrFail($id);
        $this->verifierModifiable($contrat, $request);

        try {
            $contrat->delete();
        } catch (QueryException $e) {
            return redirect()
                ->route('contrats.index')
                ->with('error', 'Ce contrat est lié à des données et ne peut pas être supprimé.');
        }

        HistoriqueAction::create([
            'id_utilisateur' => $request->user()->id_utilisateur,
            'action' => 'SUPPRESSION_CONTRAT',
            'type_entite' => 'contrat',
            'id_entite' => $contrat->id_contrat,
            'details' => 'Suppression du contrat ' . $contrat->reference,
        ]);

        return redirect()
            ->route('contrats.index')
            ->with('success', 'Contrat supprimé avec succès.');
    }

    public function soumettrePourApprobation(Request $request, int $id)
    {
        $contrat = Contrat::findOrFail($id);
        $this->verifierModifiable($contrat, $request);

        DB::transaction(function () use ($contrat, $request) {
            $contrat = Contrat::where('id_contrat', $contrat->id_contrat)
                ->where('id_entreprise', $request->user()->id_entreprise)
                ->lockForUpdate()
                ->firstOrFail();
            $this->verifierModifiable($contrat, $request);

            $contrat->statut = 'EN_ATTENTE';
            $contrat->save();

            HistoriqueAction::create([
                'id_utilisateur' => $request->user()->id_utilisateur,
                'action' => 'SOUMISSION_POUR_APPROBATION',
                'type_entite' => 'contrat',
                'id_entite' => $contrat->id_contrat,
                'details' => 'Envoi du contrat ' . $contrat->reference . ' pour approbation',
            ]);

            $responsables = DB::table('utilisateur')
                ->join('role', 'role.id_role', '=', 'utilisateur.id_role')
                ->whereRaw('LOWER(role.nom_role) = ?', ['responsable'])
                ->where('utilisateur.id_entreprise', $contrat->id_entreprise)
                ->where('utilisateur.actif', 1)
                ->pluck('utilisateur.id_utilisateur');

            foreach ($responsables as $idResponsable) {
                NotificationContrat::create([
                    'type' => 'CONTRAT_SOUMIS',
                    'message' => 'Le contrat ' . $contrat->reference . ' attend votre validation.',
                    'lu' => false,
                    'id_contrat' => $contrat->id_contrat,
                    'id_utilisateur' => $idResponsable,
                ]);
            }
        });
        return redirect()
            ->route('contrats.index')
            ->with('success', 'Contrat envoyé pour approbation.');
    }

    private function verifierModifiable(Contrat $contrat, Request $request): void
    {
        $estLeProprietaire =
            (int) $contrat->id_utilisateur ===
            (int) $request->user()->id_utilisateur;
        $estLeCreateurRH = (bool) $request->user()->peut_creer_contrat
            && (int) $contrat->id_createur === (int) $request->user()->id_utilisateur;

        abort_unless($estLeProprietaire || $estLeCreateurRH, 403);
        abort_unless(
            (int) $contrat->id_entreprise === (int) $request->user()->id_entreprise,
            403
        );
        abort_unless($contrat->statut === 'BROUILLON', 403);
    }

    private function verifierDroitCreation(Request $request): void
    {
        abort_unless(
            (int) $request->user()->id_role === 2
                && (bool) $request->user()->peut_creer_contrat,
            403
        );
    }
}
?>
