<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /** Mot de passe des comptes de démonstration. */
    private const DEMO_PASSWORD = 'Password123!';

    public function run(): void
    {
        // 1) Les 4 rôles (ids fixes : le reste de l'application s'appuie sur le nom du rôle)
        $roles = [
            1 => ['client', 'Consultation des contrats'],
            2 => ['employe', 'Création et suivi des contrats'],
            3 => ['responsable', 'Validation et rejet des contrats'],
            4 => ['administrateur', 'Gestion des utilisateurs et des paramètres'],
        ];
        foreach ($roles as $id => [$nom, $description]) {
            DB::table('role')->updateOrInsert(
                ['id_role' => $id],
                ['nom_role' => $nom, 'description' => $description]
            );
        }

        // 2) Une entreprise (créée seulement si elle n'existe pas déjà)
        if (! DB::table('entreprise')->where('id_entreprise', 1)->exists()) {
            DB::table('entreprise')->insert([
                'id_entreprise' => 1,
                'nom_entreprise' => 'EMSI',
                'email_contact' => 'contact@emsi.ma',
            ]);
        }

        // 3) Quelques types de contrats
        foreach (['Prestation de services', 'Maintenance', 'Achat', 'Partenariat'] as $nomType) {
            DB::table('type_contrat')->insertOrIgnore([
                'nom_type' => $nomType,
                'description' => null,
                'actif' => 1,
            ]);
        }

        // 4) Un compte de démonstration par rôle (mot de passe : Password123!)
        $comptes = [
            ['Test', 'Client', 'client.test@example.com', 1],
            ['Test', 'Employe', 'employe.test@example.com', 2],
            ['Test', 'Responsable', 'responsable.test@example.com', 3],
            ['Test', 'Administrateur', 'admin.test@example.com', 4],
        ];
        foreach ($comptes as [$nom, $prenom, $email, $idRole]) {
            DB::table('utilisateur')->updateOrInsert(
                ['email' => $email],
                [
                    'nom' => $nom,
                    'prenom' => $prenom,
                    'mot_de_passe_hash' => Hash::make(env('DEMO_PASSWORD', self::DEMO_PASSWORD)),
                    'langue' => 'fr',
                    'actif' => 1,
                    'id_role' => $idRole,
                    'id_entreprise' => 1,
                ]
            );
        }
    }
}
