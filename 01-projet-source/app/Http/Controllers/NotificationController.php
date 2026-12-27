<?php

namespace App\Http\Controllers;

use App\Models\NotificationContrat;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        return NotificationContrat::where(
            'id_utilisateur',
            $request->user()->id_utilisateur
        )
            ->orderByDesc('created_at')
            ->get([
                'id_notification',
                'type',
                'message',
                'lu',
                'id_contrat',
                'created_at',
            ]);
    }

    public function lire(Request $request, int $id)
    {
        $notification = NotificationContrat::where(
            'id_notification',
            $id
        )
            ->where('id_utilisateur', $request->user()->id_utilisateur)
            ->firstOrFail();

        $notification->update(['lu' => true]);

        return response()->json([
            'message' => 'Notification marquée comme lue.',
        ]);
    }
}