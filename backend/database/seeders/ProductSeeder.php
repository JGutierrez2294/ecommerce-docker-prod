<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            ['name' => 'Laptop Ultrabook 14"', 'sku' => 'TECH-001', 'description' => 'Procesador 12 núcleos, 16GB RAM, SSD 512GB.', 'price' => 899.99, 'stock' => 15, 'is_active' => true],
            ['name' => 'Audífonos Bluetooth ANC', 'sku' => 'TECH-002', 'description' => 'Cancelación activa de ruido y 30 horas de batería.', 'price' => 129.50, 'stock' => 40, 'is_active' => true],
            ['name' => 'Teclado Mecánico RGB', 'sku' => 'TECH-003', 'description' => 'Switches táctiles silenciosos en español.', 'price' => 79.00, 'stock' => 25, 'is_active' => true],
            ['name' => 'Mouse Ergonómico Inalámbrico', 'sku' => 'TECH-004', 'description' => 'Sensor óptico 4000 DPI recargable USB-C.', 'price' => 45.00, 'stock' => 50, 'is_active' => true],
            ['name' => 'Monitor 27" QHD IPS', 'sku' => 'TECH-005', 'description' => 'Resolución 2560x1440 a 100Hz con HDMI y DisplayPort.', 'price' => 269.99, 'stock' => 12, 'is_active' => true],
            ['name' => 'Mochila Antirrobo para Laptop', 'sku' => 'ACC-006', 'description' => 'Resistente al agua con puerto de carga externo.', 'price' => 54.99, 'stock' => 30, 'is_active' => true],
        ];

        foreach ($products as $product) {
            Product::updateOrCreate(['sku' => $product['sku']], $product);
        }
    }
}