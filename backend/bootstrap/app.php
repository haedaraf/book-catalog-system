<?php

use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            \App\Http\Middleware\ForceJsonResponse::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $json = fn (bool $success, string $message, int $status, mixed $errors = null) =>
            response()->json(array_filter([
                'success' => $success,
                'message' => $message,
                'errors'  => $errors,
            ], fn ($v) => $v !== null), $status);

        $exceptions->render(function (ValidationException $e) use ($json) {
            return $json(false, 'Validation failed', 422, $e->errors());
        });

        $exceptions->render(function (NotFoundHttpException $e) use ($json) {
            $previous = $e->getPrevious();

            if ($previous instanceof ModelNotFoundException) {
                $model = class_basename($previous->getModel());
                return $json(false, "{$model} not found", 404);
            }

            return $json(false, 'Route not found', 404);
        });

        $exceptions->render(function (AuthenticationException $e) use ($json) {
            return $json(false, 'Unauthenticated', 401);
        });

        $exceptions->render(function (HttpException $e) use ($json) {
            return $json(false, $e->getMessage() ?: 'HTTP error', $e->getStatusCode());
        });
    })->create();
