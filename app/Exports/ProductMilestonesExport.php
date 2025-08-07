<?php
namespace App\Exports;

use App\Models\ProductMilestone;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class ProductMilestonesExport implements FromCollection, WithHeadings, WithMapping
{
    protected $productId;
    public function __construct($productId = null)
    {
        $this->productId = $productId;
    }
    public function collection()
    {
        $query = ProductMilestone::with(['product', 'milestoneCode']);
        if ($this->productId) {
            $query->where('product_id', $this->productId);
        }
        return $query->get();
    }
    public function headings(): array
    {
        return [
            'ID', 'Product', 'Milestone Code', 'Milestone Name', 'Description', 'Duration (Days)'
        ];
    }
    public function map($milestone): array
    {
        return [
            $milestone->id,
            $milestone->product->name ?? '',
            $milestone->milestoneCode->code ?? '',
            $milestone->milestoneCode->name ?? '',
            $milestone->description,
            $milestone->duration_days,
        ];
    }
}
