<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Model;

class Contrat extends Model
{
    protected $table = 'contrat';

    protected $primaryKey = 'id_contrat';

    public $timestamps = false;

    protected $fillable = [
        'reference',
        'titre',
        'description',
        'date_debut',
        'date_fin',
        'montant',
        'id_type',
        'type_partie',
        'partie_nom',
        'partie_email',
        'partie_telephone',
        'id_client',
        'priorite',
    ];
    public function documents(): \Illuminate\Database\Eloquent\Relations\HasMany
{
    return $this->hasMany(DocumentContrat::class, 'id_contrat', 'id_contrat');
}

    public function client(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class, 'id_client', 'id_utilisateur');
    }

}
