<?php

namespace App\Controllers;

use App\Models\StatsModel;

class Dashboard extends BaseController
{
    public function index()
    {
        $session = session();

        if (!$session->get('user_id')) {
            return redirect()->to('/login');
        }

        $stats = new StatsModel();

        return view('dashboard', [
            'full_name'      => $session->get('full_name'),
            'role'           => $session->get('role'),
            'products'       => $stats->getProductsCount(),
            'stocks'         => $stats->getStocksCount(),
            'loginAttempts'  => $stats->getLoginAttemptsCount(),
        ]);
    }
}
