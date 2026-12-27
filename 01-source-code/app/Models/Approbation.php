<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Approbation extends Model
{
    protected $table = 'approbation';

    protected $primaryKey = 'id_approbation';

    public $timestamps = false;

    protected $fillable = [
        'decision',
        'commentaire',
        'date_decision',
        'id_contrat',
        'id_utilisateur',
    ];
}
?>