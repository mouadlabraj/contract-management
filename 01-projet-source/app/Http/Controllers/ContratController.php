<?php

namespace App\Http\Controllers;

use App\Models\HistoriqueAction;

use App\Models\Contrat;
use App\Models\NotificationContrat;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ContratController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Contrat::where('id_entreprise', $user->id_entreprise);

        // Le client ne voit que les contrats explicitement associés à son compte.
        if ((int) $user->id_role === 1) {
            $query->where('id_client', $user->id_utilisateur);
        }

        $contrats = $query->orderByDesc('id_contrat')->get();

        return view('contrats.index', compact('contrats'));
    }

    public function create()
    {
        $types = DB::table('type_contrat')
            ->where('actif', 1)
            ->orderBy('nom_type')
            ->get();

        $clients = $this->clientsForCompany((int) request()->user()->id_entreprise);

        return view('contrats.create', compact('types', 'clients'));
    }

    public function store(Request $request)
    {
        $donnees = $request->validate([
            'reference'   => ['required', 'string', 'max:50', 'unique:contrat,reference'],
            'titre'       => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'date_debut'  => ['required', 'date'],
            'date_fin'    => ['required', 'date', 'after_or_equal:date_debut'],
            'montant'     => ['required', 'numeric', 'min:0'],
            'id_type' => ['required', 'integer', 'exists:type_contrat,id_type'],
            ...$this->partyRules((int) $request->user()->id_entreprise),
        ]);
        $this->validatePartyLink($donnees);

        $utilisateur = $request->user();

        abort_unless($utilisateur->id_entreprise, 403);

        $contrat = new Contrat($donnees);
        $contrat->id_utilisateur = $utilisateur->id_utilisateur;
        $contrat->id_entreprise = $utilisateur->id_entreprise;
        $contrat->statut = 'BROUILLON';
        $contrat->priorite = $donnees['priorite'];
        $contrat->date_creation = now();
        $contrat->save();
        HistoriqueAction::noter('CREATION_CONTRAT', 'contrat', $contrat->id_contrat, 'Création du contrat ' . $contrat->reference);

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

        $clients = $this->clientsForCompany((int) $request->user()->id_entreprise);

        return view('contrats.edit', compact('contrat', 'types', 'clients'));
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
            'id_type' => ['required', 'integer', 'exists:type_contrat,id_type'],
            ...$this->partyRules((int) $request->user()->id_entreprise),
        ]);
        $this->validatePartyLink($donnees);

        $contrat->fill($donnees);
        $contrat->save();
        HistoriqueAction::noter('MODIFICATION_CONTRAT', 'contrat', $contrat->id_contrat, 'Modification du contrat ' . $contrat->reference);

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

        HistoriqueAction::noter('SUPPRESSION_CONTRAT', 'contrat', $contrat->id_contrat, 'Suppression du contrat ' . $contrat->reference);

        return redirect()
            ->route('contrats.index')
            ->with('success', 'Contrat supprimé avec succès.');
    }

    public function soumettrePourApprobation(Request $request, int $id)
    {
        $contrat = Contrat::findOrFail($id);
        $this->verifierModifiable($contrat, $request);

        $contrat->statut = 'EN_ATTENTE';
        $contrat->save();

        // Prévenir les responsables de l'entreprise
        NotificationContrat::contratSoumis($contrat);
        HistoriqueAction::noter('SOUMISSION_POUR_APPROBATION', 'contrat', $contrat->id_contrat, 'Envoi du contrat ' . $contrat->reference . ' pour approbation');

        return redirect()
            ->route('contrats.index')
            ->with('success', 'Contrat envoyé pour approbation.');
    }

    private function verifierModifiable(Contrat $contrat, Request $request): void
    {
        $estLeProprietaire =
            (int) $contrat->id_utilisateur ===
            (int) $request->user()->id_utilisateur;

        abort_unless($estLeProprietaire, 403);
        abort_unless($contrat->statut === 'BROUILLON', 403);
    }

    private function clientsForCompany(int $entrepriseId)
    {
        return DB::table('utilisateur as u')
            ->join('role as r', 'r.id_role', '=', 'u.id_role')
            ->where('u.id_entreprise', $entrepriseId)
            ->where('u.actif', 1)
            ->where('r.nom_role', 'client')
            ->select('u.id_utilisateur', 'u.nom', 'u.prenom', 'u.email', 'u.telephone')
            ->orderBy('u.nom')
            ->get();
    }

    private function partyRules(int $entrepriseId): array
    {
        $clientRoleIds = DB::table('role')->where('nom_role', 'client')->select('id_role');

        return [
            'type_partie' => ['required', Rule::in(['CLIENT', 'FOURNISSEUR', 'PARTENAIRE'])],
            'partie_nom' => ['required', 'string', 'max:150'],
            'partie_email' => ['nullable', 'email', 'max:254'],
            'partie_telephone' => ['nullable', 'string', 'max:30'],
            'id_client' => [
                'nullable',
                'integer',
                Rule::exists('utilisateur', 'id_utilisateur')
                    ->where(fn ($query) => $query
                        ->where('id_entreprise', $entrepriseId)
                        ->where('actif', 1)
                        ->whereIn('id_role', $clientRoleIds)),
            ],
            'priorite' => ['required', Rule::in(['BASSE', 'MOYENNE', 'HAUTE'])],
        ];
    }

    private function validatePartyLink(array $data): void
    {
        if (! empty($data['id_client']) && $data['type_partie'] !== 'CLIENT') {
            throw ValidationException::withMessages([
                'id_client' => 'Seul un contrat de type client peut être associé à un compte client.',
            ]);
        }
    }
}
?>
