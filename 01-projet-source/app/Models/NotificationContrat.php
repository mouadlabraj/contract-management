<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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

    public function contrat(): BelongsTo
    {
        return $this->belongsTo(Contrat::class, 'id_contrat', 'id_contrat');
    }

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_utilisateur', 'id_utilisateur');
    }
}