<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TacheController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = DB::table('tache as t')
            ->leftJoin('utilisateur as a', 'a.id_utilisateur', '=', 't.id_assigne')
            ->leftJoin('contrat as c', 'c.id_contrat', '=', 't.id_contrat')
            ->where('t.id_entreprise', $user->id_entreprise);

        if ((int) $user->id_role === 2) {
            $query->where(function ($q) use ($user) {
                $q->where('t.id_createur', $user->id_utilisateur)
                    ->orWhere('t.id_assigne', $user->id_utilisateur);
            });
        }

        $taches = $query->select(
            't.id_tache', 't.titre', 't.description', 't.date_echeance', 't.priorite', 't.statut',
            't.id_createur', 't.id_assigne', 't.id_contrat', 'a.nom as assigne_nom', 'a.prenom as assigne_prenom',
            'c.reference as contrat_reference'
        )->orderBy('t.date_echeance')->get();

        $membres = DB::table('utilisateur as u')
            ->join('role as r', 'r.id_role', '=', 'u.id_role')
            ->where('u.id_entreprise', $user->id_entreprise)
            ->where('u.actif', 1)
            ->whereIn('r.nom_role', ['employe', 'responsable', 'administrateur'])
            ->select('u.id_utilisateur', 'u.nom', 'u.prenom')
            ->orderBy('u.nom')->get();

        $contrats = DB::table('contrat')->where('id_entreprise', $user->id_entreprise)
            ->select('id_contrat', 'reference', 'titre')->orderByDesc('id_contrat')->limit(200)->get();

        return view('taches.index', compact('taches', 'membres', 'contrats'));
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $memberRoleIds = DB::table('role')->whereIn('nom_role', ['employe', 'responsable', 'administrateur'])->select('id_role');
        $data = $request->validate([
            'titre' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:3000'],
            'date_echeance' => ['required', 'date'],
            'priorite' => ['required', Rule::in(['BASSE', 'MOYENNE', 'HAUTE'])],
            'id_assigne' => ['nullable', 'integer', Rule::exists('utilisateur', 'id_utilisateur')->where(fn ($q) => $q
                ->where('id_entreprise', $user->id_entreprise)->where('actif', 1)->whereIn('id_role', $memberRoleIds))],
            'id_contrat' => ['nullable', 'integer', Rule::exists('contrat', 'id_contrat')->where('id_entreprise', $user->id_entreprise)],
        ]);

        DB::table('tache')->insert([
            'id_entreprise' => $user->id_entreprise,
            'id_createur' => $user->id_utilisateur,
            'id_assigne' => $data['id_assigne'] ?? $user->id_utilisateur,
            'id_contrat' => $data['id_contrat'] ?? null,
            'titre' => $data['titre'],
            'description' => $data['description'] ?? null,
            'date_echeance' => $data['date_echeance'],
            'priorite' => $data['priorite'],
            'statut' => 'A_FAIRE',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return redirect()->route('taches.index')->with('success', 'Tâche ajoutée.');
    }

    public function updateStatus(Request $request, int $id)
    {
        $user = $request->user();
        $data = $request->validate(['statut' => ['required', Rule::in(['A_FAIRE', 'EN_COURS', 'TERMINEE'])]]);
        $task = DB::table('tache')->where('id_entreprise', $user->id_entreprise)->where('id_tache', $id)->first();
        abort_unless($task, 404);
        abort_unless(
            (int) $task->id_createur === (int) $user->id_utilisateur
            || (int) $task->id_assigne === (int) $user->id_utilisateur
            || in_array((int) $user->id_role, [3, 4], true),
            403
        );

        DB::table('tache')->where('id_tache', $id)->update(['statut' => $data['statut'], 'updated_at' => now()]);

        return redirect()->route('taches.index')->with('success', 'Statut de la tâche modifié.');
    }
}
