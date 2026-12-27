<?php
use App\Http\Controllers\NotificationController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ContratController;
use App\Http\Controllers\ApprobationController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\DocumentContratController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/login', [AuthController::class, 'showLogin'])
    ->name('login');

Route::post('/login', [AuthController::class, 'login'])
    ->name('login.submit');

Route::middleware('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])
        ->name('logout');

    Route::view('/react-test', 'react-test')
        ->name('react.test');

    Route::get('/contrats', [ContratController::class, 'index'])
        ->middleware('role:employe,responsable,administrateur')
        ->name('contrats.index');

    Route::middleware('role:employe')->group(function () {
        Route::get('/contrats/create', [ContratController::class, 'create'])
            ->name('contrats.create');

        Route::post('/contrats', [ContratController::class, 'store'])
            ->name('contrats.store');

        Route::get('/contrats/{id}/edit', [ContratController::class, 'edit'])
            ->whereNumber('id')
            ->name('contrats.edit');

        Route::put('/contrats/{id}', [ContratController::class, 'update'])
            ->whereNumber('id')
            ->name('contrats.update');

        Route::delete('/contrats/{id}', [ContratController::class, 'destroy'])
            ->whereNumber('id')
            ->name('contrats.destroy');

        Route::post(
            '/contrats/{id}/soumettre',
            [ContratController::class, 'soumettrePourApprobation']
        )
            ->whereNumber('id')
            ->name('contrats.soumettre');

            Route::post(
               '/contrats/{id}/documents',
               [DocumentContratController::class, 'store']
        )
               ->whereNumber('id')
               ->name('contrats.documents.store');
               
    });
Route::get('/notifications', [NotificationController::class, 'index'])
    ->name('notifications.index');

Route::patch('/notifications/{id}/lire', [NotificationController::class, 'lire'])
    ->whereNumber('id')
    ->name('notifications.lire');
Route::get(
    '/contrats/{id}/documents/{documentId}',
    [DocumentContratController::class, 'download']
)
    ->whereNumber('id')
    ->whereNumber('documentId')
    ->middleware('role:employe,responsable,administrateur')
    ->name('contrats.documents.download');
Route::get(
    '/contrats/{id}/documents',
    [DocumentContratController::class, 'index']
)
    ->whereNumber('id')
    ->middleware('role:employe,responsable,administrateur')
    ->name('contrats.documents.index');

    Route::middleware('role:responsable')->group(function () {
        Route::get('/approbations', [ApprobationController::class, 'index'])
            ->name('approbations.index');

        Route::post('/approbations/{id}/decision', [ApprobationController::class, 'decider'])
            ->whereNumber('id')
            ->name('approbations.decider');
    });

    Route::middleware('role:administrateur')
        ->prefix('admin')
        ->name('admin.')
        ->group(function () {
            Route::get('/', [AdminController::class, 'index'])
                ->name('index');

            Route::post('/utilisateurs', [AdminController::class, 'storeUser'])
                ->name('users.store');

            Route::patch('/utilisateurs/{id}', [AdminController::class, 'updateUser'])
                ->whereNumber('id')
                ->name('users.update');

            Route::post('/types', [AdminController::class, 'storeType'])
                ->name('types.store');

            Route::patch('/types/{id}', [AdminController::class, 'updateType'])
                ->whereNumber('id')
                ->name('types.update');
           
        });
});
