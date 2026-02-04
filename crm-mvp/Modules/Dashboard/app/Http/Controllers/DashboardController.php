<?php

namespace Modules\Dashboard\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Modules\Customer\Models\Customer;
use Modules\Order\Models\Order;
use Modules\Product\Models\Product;
use Spatie\Activitylog\Models\Activity;

class DashboardController extends Controller
{
    public function stats(Request $request): JsonResponse
    {
        $period = $request->get('period', 'week');
        $now = Carbon::now();

        $dateRange = match ($period) {
            'day' => [$now->copy()->startOfDay(), $now->copy()->endOfDay()],
            'week' => [$now->copy()->subWeek(), $now],
            'month' => [$now->copy()->subMonth(), $now],
            'year' => [$now->copy()->subYear(), $now],
            default => [$now->copy()->subWeek(), $now],
        };

        $previousRange = match ($period) {
            'day' => [$now->copy()->subDays(2)->startOfDay(), $now->copy()->subDay()->endOfDay()],
            'week' => [$now->copy()->subWeeks(2), $now->copy()->subWeek()],
            'month' => [$now->copy()->subMonths(2), $now->copy()->subMonth()],
            'year' => [$now->copy()->subYears(2), $now->copy()->subYear()],
            default => [$now->copy()->subWeeks(2), $now->copy()->subWeek()],
        };

        $currentOrders = Order::whereBetween('created_at', $dateRange)->count();
        $previousOrders = Order::whereBetween('created_at', $previousRange)->count();

        $currentRevenue = Order::whereBetween('created_at', $dateRange)
            ->whereIn('status', ['completed', 'delivered'])
            ->sum('total');
        $previousRevenue = Order::whereBetween('created_at', $previousRange)
            ->whereIn('status', ['completed', 'delivered'])
            ->sum('total');

        $currentCustomers = Customer::whereBetween('created_at', $dateRange)->count();
        $previousCustomers = Customer::whereBetween('created_at', $previousRange)->count();

        $avgOrderValue = $currentOrders > 0 ? $currentRevenue / $currentOrders : 0;
        $prevAvgOrderValue = $previousOrders > 0 ? $previousRevenue / $previousOrders : 0;

        return response()->json([
            'data' => [
                'totalOrders' => $currentOrders,
                'totalRevenue' => round($currentRevenue, 2),
                'averageOrderValue' => round($avgOrderValue, 2),
                'newCustomers' => $currentCustomers,
                'ordersChange' => $this->calculateChange($currentOrders, $previousOrders),
                'revenueChange' => $this->calculateChange($currentRevenue, $previousRevenue),
                'aovChange' => $this->calculateChange($avgOrderValue, $prevAvgOrderValue),
                'customersChange' => $this->calculateChange($currentCustomers, $previousCustomers),
            ],
        ]);
    }

    public function orders(): JsonResponse
    {
        $recentOrders = Order::with('customer')
            ->latest()
            ->limit(5)
            ->get();

        return response()->json([
            'data' => $recentOrders->map(fn($o) => [
                'id' => $o->id,
                'customer' => $o->customer?->name,
                'total' => (float) $o->total,
                'status' => $o->status,
                'created_at' => $o->created_at,
            ]),
        ]);
    }

    public function revenue(Request $request): JsonResponse
    {
        $period = $request->get('period', 'month');
        $now = Carbon::now();

        $data = match ($period) {
            'week' => $this->getRevenueByDays(7),
            'month' => $this->getRevenueByDays(30),
            'year' => $this->getRevenueByMonths(12),
            default => $this->getRevenueByDays(30),
        };

        return response()->json([
            'data' => $data,
        ]);
    }

    public function topProducts(Request $request): JsonResponse
    {
        $limit = $request->get('limit', 5);

        $topProducts = DB::table('order_items')
            ->select('product_name as name', DB::raw('SUM(quantity) as sales'))
            ->groupBy('product_name')
            ->orderByDesc('sales')
            ->limit($limit)
            ->get();

        return response()->json([
            'data' => $topProducts,
        ]);
    }

    public function ordersByStatus(): JsonResponse
    {
        $statusCounts = Order::select('status', DB::raw('COUNT(*) as value'))
            ->groupBy('status')
            ->get();

        $colors = [
            'new' => '#3B82F6',
            'processing' => '#8B5CF6',
            'shipped' => '#10B981',
            'delivered' => '#F59E0B',
            'completed' => '#22C55E',
            'cancelled' => '#EF4444',
            'returned' => '#F97316',
        ];

        $labels = Order::STATUSES;

        return response()->json([
            'data' => $statusCounts->map(fn($s) => [
                'name' => $labels[$s->status] ?? $s->status,
                'value' => $s->value,
                'color' => $colors[$s->status] ?? '#6B7280',
            ]),
        ]);
    }

    public function recentActivity(Request $request): JsonResponse
    {
        $limit = $request->get('limit', 10);

        $activities = Activity::with('causer')
            ->latest()
            ->limit($limit)
            ->get();

        return response()->json([
            'data' => $activities->map(fn($a) => [
                'id' => $a->id,
                'type' => $this->getActivityType($a->subject_type),
                'message' => $a->description,
                'user' => $a->causer?->name,
                'time' => $a->created_at,
            ]),
        ]);
    }

    protected function getRevenueByDays(int $days): array
    {
        $data = [];
        $now = Carbon::now();

        for ($i = $days - 1; $i >= 0; $i--) {
            $date = $now->copy()->subDays($i);
            $amount = Order::whereDate('created_at', $date)
                ->whereIn('status', ['completed', 'delivered'])
                ->sum('total');

            $data[] = [
                'date' => $date->format('d.m'),
                'amount' => round($amount, 2),
            ];
        }

        return $data;
    }

    protected function getRevenueByMonths(int $months): array
    {
        $data = [];
        $now = Carbon::now();

        for ($i = $months - 1; $i >= 0; $i--) {
            $date = $now->copy()->subMonths($i);
            $amount = Order::whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->whereIn('status', ['completed', 'delivered'])
                ->sum('total');

            $data[] = [
                'date' => $date->format('M Y'),
                'amount' => round($amount, 2),
            ];
        }

        return $data;
    }

    protected function calculateChange(float $current, float $previous): string
    {
        if ($previous == 0) {
            return $current > 0 ? '+100%' : '0%';
        }

        $change = (($current - $previous) / $previous) * 100;
        $prefix = $change >= 0 ? '+' : '';

        return $prefix . round($change, 1) . '%';
    }

    protected function getActivityType(?string $subjectType): string
    {
        if (!$subjectType) return 'other';

        return match (true) {
            str_contains($subjectType, 'Order') => 'order',
            str_contains($subjectType, 'Customer') => 'customer',
            str_contains($subjectType, 'Product') => 'product',
            str_contains($subjectType, 'User') => 'user',
            default => 'other',
        };
    }
}
