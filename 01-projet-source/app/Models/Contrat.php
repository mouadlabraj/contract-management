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
    ];
    public function documents(): \Illuminate\Database\Eloquent\Relations\HasMany
{
    return $this->hasMany(DocumentContrat::class, 'id_contrat', 'id_contrat');
}

}