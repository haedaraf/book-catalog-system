<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    // -------------------------------------------------------------------------
    // Register
    // -------------------------------------------------------------------------

    public function test_user_can_register_with_valid_data(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name'     => 'John Doe',
            'email'    => 'john@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(201)
                 ->assertJsonStructure(['access_token', 'token_type', 'expires_in', 'user' => ['id', 'name', 'email']])
                 ->assertJsonPath('token_type', 'bearer');

        $this->assertDatabaseHas('users', ['email' => 'john@example.com']);
    }

    public function test_register_fails_when_name_is_missing(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'email'    => 'john@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(422)
                 ->assertJson(['success' => false, 'message' => 'Validation failed'])
                 ->assertJsonPath('errors.name', fn ($v) => !empty($v));
    }

    public function test_register_fails_when_email_is_already_taken(): void
    {
        User::factory()->create(['email' => 'john@example.com']);

        $response = $this->postJson('/api/v1/auth/register', [
            'name'     => 'John Doe',
            'email'    => 'john@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(422)
                 ->assertJsonPath('errors.email', fn ($v) => !empty($v));
    }

    public function test_register_fails_when_password_is_too_short(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name'     => 'John Doe',
            'email'    => 'john@example.com',
            'password' => 'short',
        ]);

        $response->assertStatus(422)
                 ->assertJsonPath('errors.password', fn ($v) => !empty($v));
    }

    // -------------------------------------------------------------------------
    // Login
    // -------------------------------------------------------------------------

    public function test_user_can_login_with_valid_credentials(): void
    {
        User::factory()->create([
            'email'    => 'john@example.com',
            'password' => bcrypt('password123'),
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email'    => 'john@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
                 ->assertJsonStructure(['access_token', 'token_type', 'expires_in'])
                 ->assertJsonPath('token_type', 'bearer');
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create(['email' => 'john@example.com']);

        $response = $this->postJson('/api/v1/auth/login', [
            'email'    => 'john@example.com',
            'password' => 'wrongpassword',
        ]);

        $response->assertStatus(401)
                 ->assertJson(['success' => false]);
    }

    public function test_login_fails_with_nonexistent_email(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email'    => 'nobody@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(401);
    }

    // -------------------------------------------------------------------------
    // Me (profile)
    // -------------------------------------------------------------------------

    public function test_authenticated_user_can_fetch_own_profile(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'api')
                         ->getJson('/api/v1/auth/me');

        $response->assertStatus(200)
                 ->assertJsonPath('id', $user->id)
                 ->assertJsonPath('email', $user->email);
    }

    public function test_unauthenticated_request_is_rejected_with_401(): void
    {
        $response = $this->getJson('/api/v1/authors');

        $response->assertStatus(401)
                 ->assertJson(['success' => false, 'message' => 'Unauthenticated']);
    }
}
