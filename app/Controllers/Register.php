<?php

namespace App\Controllers;

class Register extends BaseController
{
    public function index()
    {
        return view('auth/register', [
            'message' => session()->getFlashdata('message'),
        ]);
    }

    public function create()
    {
        $name = trim((string) $this->request->getPost('full_name'));
        $email = strtolower(trim((string) $this->request->getPost('email')));
        $password = (string) $this->request->getPost('password');
        $confirm = (string) $this->request->getPost('confirm_password');

        if ($name === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $message = 'Please enter your name and a valid email.';
        } elseif (strlen($password) < 8) {
            $message = 'Password must be at least 8 characters.';
        } elseif ($password !== $confirm) {
            $message = 'Passwords do not match.';
        } else {
            $database = db();
            $existing = $database->table('users')->where('email', $email)->get()->getRow();

            if ($existing) {
                $message = 'Email is already registered.';
            } else {
                $database->transStart();
                $database->table('users')->insert([
                    'full_name' => $name,
                    'email'     => $email,
                    'password'  => password_hash($password, PASSWORD_DEFAULT),
                    'role'      => 'Customer',
                ]);
                $userId = $database->insertID();
                $database->table('customers')->insert(['user_id' => $userId]);
                $database->transComplete();

                if ($database->transStatus()) {
                    session()->setFlashdata('message', 'Registration successful. Please log in.');
                    return redirect()->to('/login');
                }

                $message = 'Registration failed. Please try again.';
            }
        }

        session()->setFlashdata('message', $message);
        return redirect()->back();
    }
}