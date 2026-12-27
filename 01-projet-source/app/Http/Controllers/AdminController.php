<?php

namespace App\Http\Controllers;

use App\Models\HistoriqueAction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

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
                'u.id_role',
                'u.actif',
                'u.peut_creer_contrat',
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

        return view('admin.index', compact('utilisateurs', 'roles', 'types'));
    }

    public function storeUser(Request $request)
    {
        $entrepriseId = $this->entrepriseId($request);

        $data = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:254', 'unique:utilisateur,email'],
            'password' => ['required', 'string', 'min:8'],
            'id_role' => ['required', 'integer', 'exists:role,id_role'],
            'peut_creer_contrat' => ['nullable', 'boolean'],
        ]);

        $newUserId = DB::table('utilisateur')->insertGetId([
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'email' => $data['email'],
            'mot_de_passe_hash' => Hash::make($data['password']),
            'langue' => 'fr',
            'actif' => 1,
            'date_creation' => now(),
            'id_role' => $data['id_role'],
            'id_entreprise' => $entrepriseId,
            'peut_creer_contrat' => (int) $data['id_role'] === 2
                && (bool) ($data['peut_creer_contrat'] ?? false),
        ], 'id_utilisateur');

        HistoriqueAction::create([
            'id_utilisateur' => $request->user()->id_utilisateur,
            'action' => 'CREATION_UTILISATEUR',
            'type_entite' => 'utilisateur',
            'id_entite' => $newUserId,
            'details' => 'Création du compte ' . $data['email'],
        ]);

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
            'id_role' => ['required', 'integer', 'exists:role,id_role'],
            'actif' => ['required', 'boolean'],
            'password' => ['nullable', 'string', 'min:8'],
            'peut_creer_contrat' => ['nullable', 'boolean'],
        ]);

        $modifications = [
            'nom' => $data['nom'],
            'prenom' => $data['prenom'],
            'email' => $data['email'],
            'id_role' => $data['id_role'],
            'actif' => $data['actif'],
            'peut_creer_contrat' => (int) $data['id_role'] === 2
                && (bool) ($data['peut_creer_contrat'] ?? false),
        ];

        if (!empty($data['password'])) {
            $modifications['mot_de_passe_hash'] = Hash::make($data['password']);
        }

        DB::table('utilisateur')
            ->where('id_utilisateur', $id)
            ->where('id_entreprise', $entrepriseId)
            ->update($modifications);

        HistoriqueAction::create([
            'id_utilisateur' => $request->user()->id_utilisateur,
            'action' => (int) $data['actif'] === 1
                ? 'MODIFICATION_UTILISATEUR'
                : 'DESACTIVATION_UTILISATEUR',
            'type_entite' => 'utilisateur',
            'id_entite' => $id,
            'details' => 'Mise à jour du compte ' . $data['email'],
        ]);

        return redirect()->route('admin.index')
            ->with('success', 'Utilisateur modifié.');
    }

    public function storeType(Request $request)
    {
        $data = $request->validate([
            'nom_type' => ['required', 'string', 'max:30', 'unique:type_contrat,nom_type'],
            'description' => ['nullable', 'string', 'max:200'],
        ]);

        $newTypeId = DB::table('type_contrat')->insertGetId([
            'nom_type' => $data['nom_type'],
            'description' => $data['description'] ?? null,
            'actif' => 1,
        ], 'id_type');

        HistoriqueAction::create([
            'id_utilisateur' => $request->user()->id_utilisateur,
            'action' => 'CREATION_TYPE_CONTRAT',
            'type_entite' => 'type_contrat',
            'id_entite' => $newTypeId,
            'details' => 'Création du type ' . $data['nom_type'],
        ]);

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

        HistoriqueAction::create([
            'id_utilisateur' => $request->user()->id_utilisateur,
            'action' => 'MODIFICATION_TYPE_CONTRAT',
            'type_entite' => 'type_contrat',
            'id_entite' => $id,
            'details' => 'Mise à jour du type ' . $data['nom_type'],
        ]);

        return redirect()->route('admin.index')
            ->with('success', 'Type de contrat modifié.');
    }
}
