<?php

namespace App\Models;

use CodeIgniter\Model;

class StatsModel extends Model
{
    public function getProductsCount(): int
    {
        return $this->db->table('sculptures')->countAllResults();
    }

    public function getStocksCount(): int
    {
        $row = $this->db->table('sculptures')->selectSum('stock')->get()->getRow();
        return (int) ($row->stock ?? 0);
    }

    public function getLoginAttemptsCount(): int
    {
        return $this->db->table('login_history')->countAllResults();
    }
}
