<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DocumentContrat extends Model
{
    protected $table = 'document_contrat';
    protected $primaryKey = 'id';

    protected $fillable = [
        'nom_original',
        'chemin',
        'type_mime',
        'taille',
        'id_contrat',
        'id_utilisateur',
    ];

    public function contrat(): BelongsTo
    {
        return $this->belongsTo(Contrat::class, 'id_contrat', 'id_contrat');
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_utilisateur', 'id_utilisateur');
    }
}