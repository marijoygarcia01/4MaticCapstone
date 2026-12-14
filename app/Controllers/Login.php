<?php

namespace App\Controllers;

class Login extends BaseController
{
    public function index()
    {
        $session = session();

        if ($session->get('user_id')) {
            return redirect()->to('/dashboard');
        }

        return view('auth/login', [
            'message' => $session->getFlashdata('message'),
        ]);
    }

    public function attempt()
    {
        $email = trim((string) $this->request->getPost('email'));
        $password = (string) $this->request->getPost('password');

        $user = db()->table('users')
            ->select('user_id, full_name, email, password, role')
            ->where('email', $email)
            ->get()
            ->getRowArray();

        if ($user && password_verify($password, $user['password'])) {
            $session = session();
            $session->regenerate(true);
            $session->set([
                'user_id'  => (int) $user['user_id'],
                'full_name'=> $user['full_name'],
                'email'    => $user['email'],
                'role'     => $user['role'],
            ]);

            $database = db();
            $database->table('login_history')->insert([
                'user_id'      => $user['user_id'],
                'login_status' => 'Success',
            ]);
            $session->set('login_id', $database->insertID());

            return redirect()->to('/dashboard');
        }

        db()->table('login_history')->insert([
            'attempted_email' => $email,
            'login_status'    => 'Failed',
        ]);

        session()->setFlashdata('message', 'Incorrect email or password.');
        return redirect()->back();
    }
}