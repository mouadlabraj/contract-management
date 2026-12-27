<?php

namespace App\Http\Controllers;

use App\Models\HistoriqueAction;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use App\Models\Contrat;
use App\Models\NotificationContrat;

class AdminController extends Controller
{
    private function entrepriseId(Request $request): int
    {
        $id = (int) $request->user()->id_entreprise;

        abort_unless($id > 0, 403);

        return $id;
    }

    public function index(Request $request)
    {
        $entrepriseId = $this->entrepriseId($request);

        $utilisateurs = DB::table('utilisateur as u')
            ->join('role as r', 'u.id_role', '=', 'r.id_role')
            ->where('u.id_entreprise', $entrepriseId)
            ->where('u.id_utilisateur', '<>', $request->user()->id_utilisateur)
            ->select(
                'u.id_utilisateur',
                'u.nom',
                'u.prenom',
                'u.email',
                'u.telephone',
                'u.id_role',
                'u.actif',
                'r.nom_role'
            )
            ->orderBy('u.nom')
            ->get();

        $roles = DB::table('role')
            ->select('id_role', 'nom_role')
            ->orderBy('nom_role')
            ->get();

        $types = DB::table('type_contrat')
            ->select('id_type', 'nom_type', 'description', 'actif')
            ->orderBy('nom_type')
            ->get();

        $clients = DB::table('utilisateur as u')
            ->join('role as r', 'r.id_role', '=', 'u.id_role')
            ->where('u.id_entreprise', $entrepriseId)
            ->where('u.actif', 1)
            ->where('r.nom_role', 'client')
            ->select('u.id_utilisateur', 'u.nom', 'u.prenom', 'u.email')
            ->orderBy('u.nom')
            ->get();

        $contrats = Contrat::where('id_entreprise', $entrepriseId)
            ->where('type_partie', 'CLIENT')
            ->with('client:id_utilisateur,nom,prenom,email')
            ->orderByDesc('id_contrat')
            ->limit(100)
            ->get(['id_contrat', 'reference', 'titre', 'id_client', 'id_entreprise']);

        return view('admin.index', compact('utilisateurs', 'roles', 'types', 'clients', 'contrats'));
    }

    public function storeUser(Request $request)
    {
        $entrepriseId = $this->entrepriseId($request);

        $data = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:254', 'unique:utilisateur,email'],
            'telephone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8'],
            'id_role' => ['required', 'integer', 'exists:role,id_role'],
        ]);

        $idUtilisateur = DB::table('utilisateur')->insertGetId([
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'email' => $data['email'],
            'telephone' => $data['telephone'] ?? null,
            'mot_de_passe_hash' => Hash::make($data['password']),
            'langue' => 'fr',
            'actif' => 1,
            'date_creation' => now(),
            'id_role' => $data['id_role'],
            'id_entreprise' => $entrepriseId,
        ]);

        HistoriqueAction::noter('CREATION_UTILISATEUR', 'utilisateur', $idUtilisateur, 'Compte ' . $data['email']);

        return redirect()->route('admin.index')
            ->with('success', 'Utilisateur ajouté.');
    }

    public function updateUser(Request $request, int $id)
    {
        $entrepriseId = $this->entrepriseId($request);

        $utilisateur = DB::table('utilisateur')
            ->where('id_utilisateur', $id)
            ->where('id_entreprise', $entrepriseId)
            ->first();

        abort_unless($utilisateur, 404);

        $data = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => [
                'required',
                'email',
                'max:254',
                Rule::unique('utilisateur', 'email')
                    ->ignore($id, 'id_utilisateur'),
            ],
            'telephone' => ['nullable', 'string', 'max:30'],
            'id_role' => ['required', 'integer', 'exists:role,id_role'],
            'actif' => ['required', 'boolean'],
            'password' => ['nullable', 'string', 'min:8'],
        ]);

        $modifications = [
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'email' => $data['email'],
            'telephone' => $data['telephone'] ?? null,
            'id_role' => $data['id_role'],
            'actif' => $data['actif'],
        ];

        if (!empty($data['password'])) {
            $modifications['mot_de_passe_hash'] = Hash::make($data['password']);
        }

        DB::table('utilisateur')
            ->where('id_utilisateur', $id)
            ->where('id_entreprise', $entrepriseId)
            ->update($modifications);

        HistoriqueAction::noter('MODIFICATION_UTILISATEUR', 'utilisateur', $id, 'Compte ' . $data['email']);

        return redirect()->route('admin.index')
            ->with('success', 'Utilisateur modifié.');
    }

    public function storeType(Request $request)
    {
        $data = $request->validate([
            'nom_type' => ['required', 'string', 'max:30', 'unique:type_contrat,nom_type'],
            'description' => ['nullable', 'string', 'max:200'],
        ]);

        $idType = DB::table('type_contrat')->insertGetId([
            'nom_type' => $data['nom_type'],
            'description' => $data['description'] ?? null,
            'actif' => 1,
        ]);

        HistoriqueAction::noter('CREATION_TYPE_CONTRAT', 'type_contrat', $idType, $data['nom_type']);

        return redirect()->route('admin.index')
            ->with('success', 'Type de contrat ajouté.');
    }

    public function updateType(Request $request, int $id)
    {
        $data = $request->validate([
            'nom_type' => [
                'required',
                'string',
                'max:30',
                Rule::unique('type_contrat', 'nom_type')->ignore($id, 'id_type'),
            ],
            'description' => ['nullable', 'string', 'max:200'],
            'actif' => ['required', 'boolean'],
        ]);

        DB::table('type_contrat')
            ->where('id_type', $id)
            ->update($data);

        HistoriqueAction::noter('MODIFICATION_TYPE_CONTRAT', 'type_contrat', $id, $data['nom_type']);

        return redirect()->route('admin.index')
            ->with('success', 'Type de contrat modifié.');
    }

    public function assignClient(Request $request, int $id)
    {
        $entrepriseId = $this->entrepriseId($request);
        $contrat = Contrat::where('id_entreprise', $entrepriseId)->findOrFail($id);
        abort_unless($contrat->type_partie === 'CLIENT', 422);
        $roleClient = DB::table('role')->where('nom_role', 'client')->value('id_role');

        $data = $request->validate([
            'id_client' => [
                'nullable',
                'integer',
                Rule::exists('utilisateur', 'id_utilisateur')->where(fn ($query) => $query
                    ->where('id_entreprise', $entrepriseId)
                    ->where('id_role', $roleClient)
                    ->where('actif', 1)),
            ],
        ]);

        $contrat->id_client = $data['id_client'] ?? null;
        $contrat->save();

        if ($contrat->id_client) {
            NotificationContrat::clientAssocie($contrat, (int) $contrat->id_client);
        }

        HistoriqueAction::noter('AFFECTATION_CLIENT', 'contrat', $contrat->id_contrat, 'Client du contrat ' . $contrat->reference);

        return redirect()->route('admin.index')->with('success', 'Client associé au contrat.');
    }
}
