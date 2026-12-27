<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class NotificationContrat extends Model
{
    protected $table = 'notification_contrat';

    protected $primaryKey = 'id_notification';

    protected $fillable = [
        'type',
        'message',
        'lu',
        'id_contrat',
        'id_utilisateur',
    ];

    protected $casts = [
        'lu' => 'boolean',
    ];

    /**
     * À la soumission, les responsables et administrateurs de l'entreprise
     * sont prévenus. Le client lié au contrat reçoit aussi une mise à jour.
     */
    public static function contratSoumis(Contrat $contrat): void
    {
        $destinataires = User::query()
            ->where('id_entreprise', $contrat->id_entreprise)
            ->where('actif', 1)
            ->whereHas('role', fn ($q) => $q->whereIn('nom_role', ['responsable', 'administrateur']))
            ->pluck('id_utilisateur');

        if ($contrat->id_client) {
            $destinataires->push($contrat->id_client);
        }

        foreach ($destinataires->unique() as $idDestinataire) {
            self::create([
                'type' => 'CONTRAT_SOUMIS',
                'message' => Str::limit("Le contrat {$contrat->reference} a été soumis pour validation.", 255, ''),
                'id_contrat' => $contrat->id_contrat,
                'id_utilisateur' => $idDestinataire,
            ]);
        }
    }

    /**
     * Une décision a été rendue : on prévient le créateur du contrat.
     */
    public static function decision(Contrat $contrat, string $decision, ?string $commentaire): void
    {
        $verbe = $decision === 'APPROUVEE' ? 'accepté' : 'refusé';
        $message = "Le contrat {$contrat->reference} a été {$verbe}.";

        if ($commentaire !== null && trim($commentaire) !== '') {
            $message .= " Commentaire : {$commentaire}";
        }

        $destinataires = collect([$contrat->id_utilisateur]);
        if ($contrat->id_client) {
            $destinataires->push($contrat->id_client);
        }

        foreach ($destinataires->unique() as $idDestinataire) {
            self::create([
                'type' => 'CONTRAT_DECISION',
                'message' => Str::limit($message, 255, ''),
                'id_contrat' => $contrat->id_contrat,
                'id_utilisateur' => $idDestinataire,
            ]);
        }
    }

    public static function clientAssocie(Contrat $contrat, int $idClient): void
    {
        self::create([
            'type' => 'CONTRAT_CLIENT_ASSOCIE',
            'message' => Str::limit("Le contrat {$contrat->reference} est maintenant associé à votre espace.", 255, ''),
            'id_contrat' => $contrat->id_contrat,
            'id_utilisateur' => $idClient,
        ]);
    }
}
