<?php

namespace App\Controllers;

class Logout extends BaseController
{
    public function index()
    {
        $session = session();
        $loginId = $session->get('login_id');
        $userId = $session->get('user_id');

        if ($loginId && $userId) {
            db()->table('login_history')
                ->where('login_id', $loginId)
                ->where('user_id', $userId)
                ->update(['logout_date' => date('Y-m-d H:i:s')]);
        }

        $session->destroy();
        return redirect()->to('/login');
    }
}