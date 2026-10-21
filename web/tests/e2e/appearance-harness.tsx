// Uses production components, without mounting auth, APIs, or a chat runner.
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Inbox, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../src/components/ui/button';
import { Input } from '../../src/components/ui/input';
import { Textarea } from '../../src/components/ui/textarea';
import { Label } from '../../src/components/ui/label';
import { Checkbox } from '../../src/components/ui/checkbox';
import { Switch } from '../../src/components/ui/switch';
import { Badge } from '../../src/components/ui/badge';
import { Card, CardContent } from '../../src/components/ui/card';
import { Skeleton } from '../../src/components/ui/skeleton';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '../../src/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '../../src/components/ui/tabs';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../../src/components/ui/dialog';
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '../../src/components/ui/sheet';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '../../src/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '../../src/components/ui/dropdown-menu';
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '../../src/components/ui/tooltip';
import { Toaster } from '../../src/components/ui/sonner';
import { EmptyState } from '../../src/components/common/EmptyState';
import { PageHeader } from '../../src/components/common/PageHeader';
import { useTheme } from '../../src/hooks/useTheme';
import '../../src/styles/globals.css';

function Harness() {
  useTheme();
  const [value, setValue] = useState('first');
  const [checked, setChecked] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [action, setAction] = useState('未选择');
  return (
    <div className="h-dvh overflow-auto p-6 sm:p-10">
      <main className="mx-auto max-w-5xl space-y-6">
        <PageHeader
          title="公共视觉组件"
          subtitle="真实组件的独立检查页，仅用于开发验收。"
        />
        <Card>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-3">
              <Button>主要操作</Button>
              <Button variant="outline">次要操作</Button>
              <Button variant="ghost">轻操作</Button>
              <Button variant="destructive">危险操作</Button>
              <Button disabled>禁用操作</Button>
              <Button disabled aria-busy="true">
                <Loader2 className="animate-spin" />
                加载中
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sample-input">输入内容</Label>
                <Input id="sample-input" placeholder="输入内容" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="invalid-input">错误状态</Label>
                <Input
                  id="invalid-input"
                  aria-invalid="true"
                  aria-describedby="invalid-description"
                  defaultValue="无效值"
                />
                <p id="invalid-description" className="text-xs text-error">
                  请检查输入内容
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sample-textarea">多行内容</Label>
                <Textarea id="sample-textarea" placeholder="保留原有编辑行为" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sample-select">选择内容</Label>
                <Select value={value} onValueChange={setValue}>
                  <SelectTrigger id="sample-select" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="first">第一项</SelectItem>
                    <SelectItem value="second">第二项</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-wrap gap-6">
              <Label htmlFor="sample-checkbox">
                <Checkbox
                  id="sample-checkbox"
                  checked={checked}
                  onCheckedChange={(v) => setChecked(v === true)}
                />
                复选项
              </Label>
              <Label htmlFor="sample-switch">
                <Switch
                  id="sample-switch"
                  checked={enabled}
                  onCheckedChange={setEnabled}
                />
                开关项
              </Label>
            </div>
            <Tabs defaultValue="one">
              <TabsList>
                <TabsTrigger value="one">第一页</TabsTrigger>
                <TabsTrigger value="two">第二页</TabsTrigger>
              </TabsList>
              <TabsContent value="one">第一面板</TabsContent>
              <TabsContent value="two">第二面板</TabsContent>
            </Tabs>
            <div className="flex gap-2">
              <Badge variant="success">成功</Badge>
              <Badge variant="warning">警告</Badge>
              <Badge variant="error">错误</Badge>
              <Badge variant="info">信息</Badge>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">打开对话框</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>对话框</DialogTitle>
                    <DialogDescription>
                      检查键盘焦点和关闭行为。
                    </DialogDescription>
                  </DialogHeader>
                  <Label htmlFor="dialog-input">弹窗内容</Label>
                  <Input id="dialog-input" />
                </DialogContent>
              </Dialog>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">打开抽屉</Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>抽屉</SheetTitle>
                    <SheetDescription>检查窄屏和关闭行为。</SheetDescription>
                  </SheetHeader>
                  <div className="px-4">
                    <Label htmlFor="sheet-input">抽屉内容</Label>
                    <Input id="sheet-input" />
                  </div>
                </SheetContent>
              </Sheet>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">打开浮层</Button>
                </PopoverTrigger>
                <PopoverContent>
                  <Label htmlFor="popover-input">浮层内容</Label>
                  <Input id="popover-input" />
                </PopoverContent>
              </Popover>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">操作菜单</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => setAction('已选择')}>
                    选择操作
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled>不可用操作</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline">提示入口</Button>
                  </TooltipTrigger>
                  <TooltipContent>键盘也可查看提示</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Button
                variant="outline"
                onClick={() => toast.success('操作成功')}
              >
                成功通知
              </Button>
              <Button variant="outline" onClick={() => toast.error('操作失败')}>
                错误通知
              </Button>
            </div>
            <p role="status" className="text-sm text-muted-foreground">
              {action}
            </p>
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <EmptyState
              icon={Inbox}
              title="暂无内容"
              description="空状态保留说明和操作入口。"
              action={<Button variant="outline">开始操作</Button>}
            />
          </CardContent>
        </Card>
      </main>
      <Toaster />
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Harness />);
