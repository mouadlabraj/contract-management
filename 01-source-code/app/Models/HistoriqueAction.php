<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HistoriqueAction extends Model
{
    protected $table = 'historique_action';
    protected $primaryKey = 'id_action';
    public $timestamps = false;
    protected $fillable = ['id_utilisateur', 'action', 'type_entite', 'id_entite', 'details', 'date_action'];

    public static function noter(string $action, string $type, int $id, string $details): void
    {
        self::create([
            'id_utilisateur' => auth()->id(),
            'action' => $action,
            'type_entite' => $type,
            'id_entite' => $id,
            'details' => $details,
        ]);
    }
}
