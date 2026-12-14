<?php

use CodeIgniter\Router\RouteCollection;

/**
 * @var RouteCollection $routes
 */
$routes->get('/', 'Dashboard::index');
$routes->get('dashboard', 'Dashboard::index');

$routes->get('login', 'Login::index');
$routes->post('login', 'Login::attempt');

$routes->get('register', 'Register::index');
$routes->post('register', 'Register::create');

$routes->get('logout', 'Logout::index');
