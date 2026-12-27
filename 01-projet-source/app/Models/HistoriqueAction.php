<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HistoriqueAction extends Model
{
    // Legacy installs may have called this table historique_action. The V2
    // migration safely renames it to match the existing audit table in MySQL.
    protected $table = 'action_audit';
    protected $primaryKey = 'id_action';
    public $timestamps = false;

    protected $fillable = [
        'id_utilisateur',
        'action',
        'type_entite',
        'id_entite',
        'details',
        'date_action',
    ];
}
