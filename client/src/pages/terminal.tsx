import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Activity,
  Loader2,
} from "lucide-react";
import type { Position, Order, Fill, MarketData } from "@shared/schema";

const defaultSymbols = [
  { symbol: "BTCUSDT", name: "Bitcoin" },
  { symbol: "ETHUSDT", name: "Ethereum" },
  { symbol: "SOLUSDT", name: "Solana" },
  { symbol: "XRPUSDT", name: "XRP" },
  { symbol: "BNBUSDT", name: "BNB" },
  { symbol: "ADAUSDT", name: "Cardano" },
];

export default function Terminal() {
  const { toast } = useToast();
  const { selectedSymbol, setSelectedSymbol, challengeAccount, marketData, setPositions, setOpenOrders, setFills, positions, openOrders, fills } = useAppStore();
  const chartRef = useRef<HTMLDivElement>(null);
  
  const [orderType, setOrderType] = useState<"market" | "limit" | "conditional">("market");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("0.01");
  const [price, setPrice] = useState("");
  const [triggerPrice, setTriggerPrice] = useState("");
  const [leverage, setLeverage] = useState([5]);
  const [enableSl, setEnableSl] = useState(false);
  const [enableTp, setEnableTp] = useState(false);
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  
  // Fetch trade state from API
  const { data: tradeState, isLoading: isLoadingState } = useQuery({
    queryKey: ['/api/trade/state', challengeAccount?.id],
    enabled: !!challengeAccount?.id,
    refetchInterval: 5000, // Refetch every 5 seconds
  });
  
  // Update local state when trade state changes
  useEffect(() => {
    if (tradeState) {
      if (tradeState.positions) setPositions(tradeState.positions);
      if (tradeState.openOrders) setOpenOrders(tradeState.openOrders);
      if (tradeState.recentFills) setFills(tradeState.recentFills);
    }
  }, [tradeState, setPositions, setOpenOrders, setFills]);
  
  // Place order mutation
  const placeOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest('POST', '/api/trade/order', orderData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/trade/state'] });
      queryClient.invalidateQueries({ queryKey: ['/api/challenge/status'] });
      toast({
        title: "Order Placed",
        description: `${side.toUpperCase()} ${quantity} ${selectedSymbol} at ${orderType === "market" ? "Market" : `$${price}`}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Order Failed",
        description: error.message || "Failed to place order",
        variant: "destructive",
      });
    },
  });
  
  // Close position mutation
  const closePositionMutation = useMutation({
    mutationFn: async (positionId: string) => {
      const response = await apiRequest('POST', '/api/trade/close', { positionId });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/trade/state'] });
      queryClient.invalidateQueries({ queryKey: ['/api/challenge/status'] });
      toast({
        title: "Position Closed",
        description: `P&L: ${data.pnl >= 0 ? '+' : ''}$${data.pnl?.toFixed(2) || '0'}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Close Position",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    },
  });
  
  // Get current symbol market data from store (updated via WebSocket)
  const currentMarketData: MarketData | undefined = marketData[selectedSymbol];
  const currentPrice = currentMarketData?.markPrice || 43250.50;
  const priceChange = currentMarketData?.change24h || 0;
  
  const handlePlaceOrder = async () => {
    if (!challengeAccount || challengeAccount.status !== "active") {
      toast({
        title: "Cannot place order",
        description: "You don't have an active challenge account.",
        variant: "destructive",
      });
      return;
    }
    
    placeOrderMutation.mutate({
      accountId: challengeAccount.id,
      symbol: selectedSymbol,
      type: orderType,
      side,
      quantity: parseFloat(quantity),
      price: orderType === "market" ? null : parseFloat(price),
      triggerPrice: orderType === "conditional" ? parseFloat(triggerPrice) : null,
      leverage: leverage[0],
      stopLoss: enableSl && stopLoss ? parseFloat(stopLoss) : null,
      takeProfit: enableTp && takeProfit ? parseFloat(takeProfit) : null,
    });
  };
  
  // Mock chart with canvas
  useEffect(() => {
    if (!chartRef.current) return;
    
    const canvas = document.createElement("canvas");
    canvas.width = chartRef.current.clientWidth;
    canvas.height = 400;
    chartRef.current.innerHTML = "";
    chartRef.current.appendChild(canvas);
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Generate mock candlestick data
    const data: { open: number; high: number; low: number; close: number }[] = [];
    let basePrice = currentPrice;
    for (let i = 0; i < 100; i++) {
      const change = (Math.random() - 0.5) * basePrice * 0.02;
      const open = basePrice;
      const close = basePrice + change;
      const high = Math.max(open, close) + Math.random() * basePrice * 0.005;
      const low = Math.min(open, close) - Math.random() * basePrice * 0.005;
      data.push({ open, high, low, close });
      basePrice = close;
    }
    
    // Draw background
    ctx.fillStyle = "hsl(225 15% 11%)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid
    ctx.strokeStyle = "hsl(225 12% 18%)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 10; i++) {
      const y = (canvas.height / 10) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
    
    // Draw candlesticks
    const candleWidth = (canvas.width - 40) / data.length;
    const minPrice = Math.min(...data.map(d => d.low));
    const maxPrice = Math.max(...data.map(d => d.high));
    const priceRange = maxPrice - minPrice;
    
    data.forEach((candle, i) => {
      const x = 20 + i * candleWidth;
      const isGreen = candle.close >= candle.open;
      
      const openY = canvas.height - ((candle.open - minPrice) / priceRange) * (canvas.height - 40) - 20;
      const closeY = canvas.height - ((candle.close - minPrice) / priceRange) * (canvas.height - 40) - 20;
      const highY = canvas.height - ((candle.high - minPrice) / priceRange) * (canvas.height - 40) - 20;
      const lowY = canvas.height - ((candle.low - minPrice) / priceRange) * (canvas.height - 40) - 20;
      
      // Wick
      ctx.strokeStyle = isGreen ? "#22c55e" : "#ef4444";
      ctx.beginPath();
      ctx.moveTo(x + candleWidth / 2, highY);
      ctx.lineTo(x + candleWidth / 2, lowY);
      ctx.stroke();
      
      // Body
      ctx.fillStyle = isGreen ? "#22c55e" : "#ef4444";
      const bodyTop = Math.min(openY, closeY);
      const bodyHeight = Math.abs(closeY - openY) || 1;
      ctx.fillRect(x + 1, bodyTop, candleWidth - 2, bodyHeight);
    });
    
  }, [selectedSymbol, currentPrice]);
  
  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden" id="trading-terminal">
      {/* Symbol Selector Bar */}
      <div className="flex items-center gap-2 p-2 border-b border-border bg-card overflow-x-auto">
        {defaultSymbols.map((sym) => {
          const symData = marketData[sym.symbol];
          const change = symData?.change24h || 0;
          return (
            <Button
              key={sym.symbol}
              variant={selectedSymbol === sym.symbol ? "secondary" : "ghost"}
              size="sm"
              className="flex-shrink-0 gap-2"
              onClick={() => setSelectedSymbol(sym.symbol)}
              data-testid={`button-symbol-${sym.symbol.toLowerCase()}`}
            >
              <span className="font-mono font-medium">{sym.symbol}</span>
              <span className={`text-xs ${change >= 0 ? 'text-profit' : 'text-loss'}`}>
                {change >= 0 ? '+' : ''}{change.toFixed(2)}%
              </span>
            </Button>
          );
        })}
      </div>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Main Chart Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Price Header */}
          <div className="flex items-center gap-6 p-3 border-b border-border bg-card" id="mark-price">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold font-mono">
                  ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                <Badge 
                  variant="secondary" 
                  className={priceChange >= 0 ? 'bg-profit-subtle text-profit' : 'bg-loss-subtle text-loss'}
                >
                  {priceChange >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Mark Price</p>
            </div>
            <div className="text-sm">
              <p className="text-muted-foreground">24h High</p>
              <p className="font-mono">${(currentMarketData?.high24h || currentPrice * 1.03).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="text-sm">
              <p className="text-muted-foreground">24h Low</p>
              <p className="font-mono">${(currentMarketData?.low24h || currentPrice * 0.97).toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="text-sm">
              <p className="text-muted-foreground">24h Volume</p>
              <p className="font-mono">${((currentMarketData?.volume24h || 1200000000) / 1000000000).toFixed(1)}B</p>
            </div>
          </div>
          
          {/* Chart */}
          <div className="flex-1 p-2" id="trading-chart">
            <div ref={chartRef} className="w-full h-full rounded-md overflow-hidden" />
          </div>
          
          {/* Bottom Tables */}
          <div className="h-64 border-t border-border">
            <Tabs defaultValue="positions" className="h-full flex flex-col">
              <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent px-2">
                <TabsTrigger value="positions" className="gap-1" data-testid="tab-positions">
                  Positions
                  {positions.length > 0 && (
                    <Badge variant="secondary" className="h-5 px-1.5">{positions.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="orders" data-testid="tab-orders">
                  Open Orders
                  {openOrders.length > 0 && (
                    <Badge variant="secondary" className="h-5 px-1.5">{openOrders.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="fills" data-testid="tab-fills">Fills</TabsTrigger>
              </TabsList>
              
              <TabsContent value="positions" className="flex-1 overflow-auto m-0 p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Entry</TableHead>
                      <TableHead>Mark</TableHead>
                      <TableHead>Liq. Price</TableHead>
                      <TableHead>PnL</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {positions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No open positions
                        </TableCell>
                      </TableRow>
                    ) : (
                      positions.map((pos: Position) => (
                        <TableRow key={pos.id}>
                          <TableCell className="font-mono">{pos.symbol}</TableCell>
                          <TableCell>
                            <Badge variant={pos.side === 'buy' ? 'default' : 'destructive'}>
                              {pos.side.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono">{pos.quantity}</TableCell>
                          <TableCell className="font-mono">${pos.entryPrice.toLocaleString()}</TableCell>
                          <TableCell className="font-mono">${pos.markPrice.toLocaleString()}</TableCell>
                          <TableCell className="font-mono">${pos.liquidationPrice.toLocaleString()}</TableCell>
                          <TableCell className={`font-mono ${pos.unrealizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                            {pos.unrealizedPnl >= 0 ? '+' : ''}${pos.unrealizedPnl.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Button 
                              size="icon" 
                              variant="ghost"
                              onClick={() => closePositionMutation.mutate(pos.id)}
                              disabled={closePositionMutation.isPending}
                            >
                              {closePositionMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <X className="h-4 w-4" />
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
              
              <TabsContent value="orders" className="flex-1 overflow-auto m-0 p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {openOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No open orders
                        </TableCell>
                      </TableRow>
                    ) : (
                      openOrders.map((order: Order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-mono">{order.symbol}</TableCell>
                          <TableCell className="capitalize">{order.type}</TableCell>
                          <TableCell>
                            <Badge variant={order.side === 'buy' ? 'default' : 'destructive'}>
                              {order.side.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono">{order.quantity}</TableCell>
                          <TableCell className="font-mono">${order.price?.toLocaleString() || '-'}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{order.status}</Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
              
              <TabsContent value="fills" className="flex-1 overflow-auto m-0 p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Time</TableHead>
                      <TableHead>Symbol</TableHead>
                      <TableHead>Side</TableHead>
                      <TableHead>Size</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>P&L</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fills.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No fills
                        </TableCell>
                      </TableRow>
                    ) : (
                      fills.map((fill: Fill) => (
                        <TableRow key={fill.id}>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(fill.timestamp).toLocaleTimeString()}
                          </TableCell>
                          <TableCell className="font-mono">{fill.symbol}</TableCell>
                          <TableCell>
                            <Badge variant={fill.side === 'buy' ? 'default' : 'destructive'}>
                              {fill.side.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-mono">{fill.quantity}</TableCell>
                          <TableCell className="font-mono">${fill.price.toLocaleString()}</TableCell>
                          <TableCell className={`font-mono ${fill.realizedPnl >= 0 ? 'text-profit' : 'text-loss'}`}>
                            {fill.realizedPnl >= 0 ? '+' : ''}${fill.realizedPnl.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TabsContent>
            </Tabs>
          </div>
        </div>
        
        {/* Right Panel - Order Form */}
        <div className="w-80 border-l border-border flex flex-col bg-card" id="order-panel">
          <div className="p-3 border-b border-border">
            <Tabs value={orderType} onValueChange={(v) => setOrderType(v as typeof orderType)}>
              <TabsList className="w-full">
                <TabsTrigger value="market" className="flex-1" data-testid="tab-market">Market</TabsTrigger>
                <TabsTrigger value="limit" className="flex-1" data-testid="tab-limit">Limit</TabsTrigger>
                <TabsTrigger value="conditional" className="flex-1" data-testid="tab-conditional">Cond.</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-4">
            {/* Buy/Sell Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={side === "buy" ? "default" : "outline"}
                className={side === "buy" ? "bg-profit hover:bg-profit/90" : ""}
                onClick={() => setSide("buy")}
                data-testid="button-side-buy"
              >
                <TrendingUp className="h-4 w-4 mr-1" />
                Buy/Long
              </Button>
              <Button
                variant={side === "sell" ? "default" : "outline"}
                className={side === "sell" ? "bg-loss hover:bg-loss/90" : ""}
                onClick={() => setSide("sell")}
                data-testid="button-side-sell"
              >
                <TrendingDown className="h-4 w-4 mr-1" />
                Sell/Short
              </Button>
            </div>
            
            {/* Leverage */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Leverage</Label>
                <Badge variant="secondary">{leverage[0]}x</Badge>
              </div>
              <Slider
                value={leverage}
                onValueChange={setLeverage}
                min={1}
                max={selectedSymbol.includes("BTC") || selectedSymbol.includes("ETH") ? 5 : 3}
                step={1}
                data-testid="slider-leverage"
              />
              <p className="text-xs text-muted-foreground">
                Max: {selectedSymbol.includes("BTC") || selectedSymbol.includes("ETH") ? "5x" : "3x"}
              </p>
            </div>
            
            {/* Price (for Limit/Conditional) */}
            {(orderType === "limit" || orderType === "conditional") && (
              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder={currentPrice.toString()}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  data-testid="input-price"
                />
              </div>
            )}
            
            {/* Trigger Price (for Conditional) */}
            {orderType === "conditional" && (
              <div className="space-y-2">
                <Label htmlFor="trigger">Trigger Price</Label>
                <Input
                  id="trigger"
                  type="number"
                  placeholder="Trigger at..."
                  value={triggerPrice}
                  onChange={(e) => setTriggerPrice(e.target.value)}
                  data-testid="input-trigger-price"
                />
              </div>
            )}
            
            {/* Quantity */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                step="0.001"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                data-testid="input-quantity"
              />
              <div className="grid grid-cols-4 gap-1">
                {[25, 50, 75, 100].map((pct) => (
                  <Button
                    key={pct}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => setQuantity((0.1 * pct / 100).toFixed(3))}
                    data-testid={`button-qty-${pct}`}
                  >
                    {pct}%
                  </Button>
                ))}
              </div>
            </div>
            
            {/* SL/TP */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="sl-toggle" className="flex items-center gap-2">
                  <Switch
                    id="sl-toggle"
                    checked={enableSl}
                    onCheckedChange={setEnableSl}
                    data-testid="switch-sl"
                  />
                  Stop Loss
                </Label>
              </div>
              {enableSl && (
                <Input
                  type="number"
                  placeholder="Stop loss price"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  data-testid="input-sl"
                />
              )}
              
              <div className="flex items-center justify-between">
                <Label htmlFor="tp-toggle" className="flex items-center gap-2">
                  <Switch
                    id="tp-toggle"
                    checked={enableTp}
                    onCheckedChange={setEnableTp}
                    data-testid="switch-tp"
                  />
                  Take Profit
                </Label>
              </div>
              {enableTp && (
                <Input
                  type="number"
                  placeholder="Take profit price"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  data-testid="input-tp"
                />
              )}
            </div>
            
            {/* Order Summary */}
            <Card className="bg-muted/30">
              <CardContent className="p-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Value</span>
                  <span className="font-mono">${(parseFloat(quantity) * currentPrice).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Margin Required</span>
                  <span className="font-mono">${((parseFloat(quantity) * currentPrice) / leverage[0]).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. Fee</span>
                  <span className="font-mono">$0.50</span>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="p-3 border-t border-border">
            <Button
              className={`w-full ${side === 'buy' ? 'bg-profit hover:bg-profit/90' : 'bg-loss hover:bg-loss/90'}`}
              size="lg"
              onClick={handlePlaceOrder}
              disabled={placeOrderMutation.isPending || !challengeAccount || challengeAccount.status !== "active"}
              data-testid="button-place-order"
            >
              {placeOrderMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  {side === 'buy' ? 'Buy' : 'Sell'} {selectedSymbol}
                </>
              )}
            </Button>
            
            {challengeAccount?.status === "failed" && (
              <p className="text-xs text-destructive text-center mt-2">
                Challenge failed. Trading disabled.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
