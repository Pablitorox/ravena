# Painel da Ravena: botões que colam um comando no Discord e enviam.
# Cada clique = uma mensagem enviada por você. Nada é enviado sozinho.
# Os botões ficam em comandos.json (mesma pasta); edite à vontade.

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type @"
using System;
using System.Runtime.InteropServices;
public static class Janela {
    [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
    [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
    [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int vKey);
}
"@
# Teclas de atalho globais (funcionam com o Discord em foco).
Add-Type -ReferencedAssemblies System.Windows.Forms @"
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Windows.Forms;
public class Atalhos : NativeWindow {
    [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr hWnd, int id, uint mod, uint vk);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr hWnd, int id);
    List<int> ids = new List<int>();
    public event Action<int> Pressionado;
    public Atalhos() { CreateHandle(new CreateParams()); }
    public bool Registrar(int id, uint mod, uint vk) {
        if (!RegisterHotKey(Handle, id, mod | 0x4000, vk)) return false; // 0x4000 = sem repetir ao segurar
        ids.Add(id); return true;
    }
    public void Liberar() { foreach (int id in ids) UnregisterHotKey(Handle, id); ids.Clear(); DestroyHandle(); }
    protected override void WndProc(ref Message m) {
        if (m.Msg == 0x0312 && Pressionado != null) Pressionado(m.WParam.ToInt32());
        base.WndProc(ref m);
    }
}
"@
[System.Windows.Forms.Application]::EnableVisualStyles()

$pasta = Split-Path -Parent $MyInvocation.MyCommand.Path
$grupos = Get-Content -Raw -Encoding UTF8 (Join-Path $pasta 'comandos.json') | ConvertFrom-Json

$form = New-Object System.Windows.Forms.Form
$form.Text = 'Painel da Ravena'
$form.TopMost = $true
$form.AutoSize = $true
$form.AutoSizeMode = 'GrowAndShrink'
$form.FormBorderStyle = 'FixedToolWindow'
$form.StartPosition = 'Manual'
$form.Location = New-Object System.Drawing.Point(40, 120)
$form.Font = New-Object System.Drawing.Font('Segoe UI', 9.5)
$form.BackColor = [System.Drawing.Color]::FromArgb(30, 32, 44)
$form.ForeColor = [System.Drawing.Color]::White

$raiz = New-Object System.Windows.Forms.FlowLayoutPanel
$raiz.FlowDirection = 'TopDown'
$raiz.AutoSize = $true
$raiz.WrapContents = $false
$raiz.Padding = New-Object System.Windows.Forms.Padding(8)
$form.Controls.Add($raiz)

$status = New-Object System.Windows.Forms.Label
$status.AutoSize = $true
$status.ForeColor = [System.Drawing.Color]::FromArgb(170, 175, 195)
$status.Text = 'Abra o canal da Ravena no Discord e clique num botão.'

$botoes = New-Object System.Collections.ArrayList
$coral = [System.Drawing.Color]::FromArgb(255, 91, 74)

function Enviar-Comando([string]$texto) {
    $proc = Get-Process -Name 'Discord*' -ErrorAction SilentlyContinue |
        Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero } | Select-Object -First 1
    if (-not $proc) {
        $status.ForeColor = $coral
        $status.Text = 'Discord não encontrado. Abra o app do Discord (no navegador não funciona).'
        return
    }
    # evita clique duplo acidental
    foreach ($b in $botoes) { $b.Enabled = $false }

    $anterior = $null
    try { if ([System.Windows.Forms.Clipboard]::ContainsText()) { $anterior = [System.Windows.Forms.Clipboard]::GetText() } } catch {}
    [System.Windows.Forms.Clipboard]::SetText($texto)

    # se veio de uma tecla de atalho, espera soltar Alt/Ctrl/Shift antes de colar
    for ($i = 0; $i -lt 30; $i++) {
        if (([Janela]::GetAsyncKeyState(0x12) -band 0x8000) -or ([Janela]::GetAsyncKeyState(0x11) -band 0x8000) -or ([Janela]::GetAsyncKeyState(0x10) -band 0x8000)) { Start-Sleep -Milliseconds 50 } else { break }
    }

    $h = $proc.MainWindowHandle
    if ([Janela]::IsIconic($h)) { [void][Janela]::ShowWindow($h, 9) }
    [void][Janela]::SetForegroundWindow($h)
    Start-Sleep -Milliseconds 250
    [System.Windows.Forms.SendKeys]::SendWait('^v')
    if ($chkEnviar.Checked) {
        Start-Sleep -Milliseconds 120
        [System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
    }
    Start-Sleep -Milliseconds 300
    if ($null -ne $anterior) { try { [System.Windows.Forms.Clipboard]::SetText($anterior) } catch {} }

    $status.ForeColor = [System.Drawing.Color]::FromArgb(140, 220, 160)
    $status.Text = ($(if ($chkEnviar.Checked) { 'Enviado: ' } else { 'Colado (aperte Enter): ' })) + $texto
    $timer = New-Object System.Windows.Forms.Timer
    $timer.Interval = 1200
    $timer.Add_Tick({ foreach ($b in $botoes) { $b.Enabled = $true }; $this.Stop(); $this.Dispose() })
    $timer.Start()
}

# Pergunta um valor numa janelinha (para comandos com {campo}). Retorna $null se cancelar.
$ultimos = @{}
function Pedir-Valor([string]$titulo, [string]$campo, [string]$padrao) {
    $d = New-Object System.Windows.Forms.Form
    $d.Text = $titulo
    $d.TopMost = $true
    $d.FormBorderStyle = 'FixedDialog'
    $d.MinimizeBox = $false; $d.MaximizeBox = $false
    $d.StartPosition = 'CenterParent'
    $d.AutoSize = $true; $d.AutoSizeMode = 'GrowAndShrink'
    $d.Font = $form.Font
    $p = New-Object System.Windows.Forms.FlowLayoutPanel
    $p.FlowDirection = 'TopDown'; $p.AutoSize = $true
    $p.Padding = New-Object System.Windows.Forms.Padding(10)
    $l = New-Object System.Windows.Forms.Label
    $l.Text = (Get-Culture).TextInfo.ToTitleCase($campo) + ':'
    $l.AutoSize = $true
    $t = New-Object System.Windows.Forms.TextBox
    $t.Width = 220; $t.Text = $padrao
    $linha = New-Object System.Windows.Forms.FlowLayoutPanel
    $linha.AutoSize = $true
    $ok = New-Object System.Windows.Forms.Button
    $ok.Text = 'Enviar'; $ok.DialogResult = 'OK'
    $cancelar = New-Object System.Windows.Forms.Button
    $cancelar.Text = 'Cancelar'; $cancelar.DialogResult = 'Cancel'
    $linha.Controls.AddRange(@($ok, $cancelar))
    $p.Controls.AddRange(@($l, $t, $linha))
    $d.Controls.Add($p)
    $d.AcceptButton = $ok; $d.CancelButton = $cancelar
    $d.Add_Shown({ $d.Activate(); [void][Janela]::SetForegroundWindow($d.Handle); $t.Focus(); $t.SelectAll() })
    $r = $d.ShowDialog($form)
    $valor = $t.Text.Trim()
    $d.Dispose()
    if ($r -ne 'OK' -or $valor -eq '') { return $null }
    return $valor
}

# Troca cada {campo} do comando pelo valor digitado e envia.
function Enviar-Botao([string]$comando) {
    $campos = [regex]::Matches($comando, '\{([^}]+)\}') | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique
    foreach ($c in $campos) {
        $chave = "$comando|$c"
        $padrao = if ($ultimos.ContainsKey($chave)) { $ultimos[$chave] } else { '' }
        $v = Pedir-Valor $comando $c $padrao
        if ($null -eq $v) { $status.Text = 'Cancelado.'; return }
        $ultimos[$chave] = $v
        $comando = $comando.Replace("{$c}", $v)
    }
    Enviar-Comando $comando
}

function Novo-Botao([string]$rotulo, [string]$comando) {
    $b = New-Object System.Windows.Forms.Button
    $b.Text = $rotulo
    $b.Tag = $comando
    $b.AutoSize = $true
    $b.MinimumSize = New-Object System.Drawing.Size(96, 34)
    $b.FlatStyle = 'Flat'
    $b.FlatAppearance.BorderColor = [System.Drawing.Color]::FromArgb(70, 75, 100)
    $b.BackColor = [System.Drawing.Color]::FromArgb(44, 47, 64)
    $b.ForeColor = [System.Drawing.Color]::White
    $b.Margin = New-Object System.Windows.Forms.Padding(3)
    $tip.SetToolTip($b, $comando)
    $b.Add_Click({ Enviar-Botao $this.Tag })
    [void]$botoes.Add($b)
    return $b
}

$tip = New-Object System.Windows.Forms.ToolTip

# "Alt+1", "Ctrl+Shift+F2"... -> registra a tecla e liga ao botão
$hk = New-Object Atalhos
$porAtalho = @{}
$atalhosFalhos = New-Object System.Collections.ArrayList
function Registrar-Atalho([string]$texto, $botao) {
    $mod = 0; $tecla = $null
    foreach ($parte in ($texto -split '\+')) {
        switch ($parte.Trim().ToLower()) {
            'alt'   { $mod = $mod -bor 1 }
            'ctrl'  { $mod = $mod -bor 2 }
            'shift' { $mod = $mod -bor 4 }
            'win'   { $mod = $mod -bor 8 }
            default { $p = $parte.Trim(); if ($p -match '^\d$') { $p = "D$p" }; try { $tecla = [System.Windows.Forms.Keys]$p } catch {} }
        }
    }
    $id = $porAtalho.Count + 1
    if ($null -eq $tecla -or -not $hk.Registrar($id, $mod, [uint32]$tecla)) { [void]$atalhosFalhos.Add($texto); return $false }
    $porAtalho[$id] = $botao
    return $true
}
$hk.add_Pressionado([Action[int]]{
    param($id)
    $b = $porAtalho[$id]
    if ($b -and $b.Enabled) { Enviar-Botao $b.Tag }
})

foreach ($g in $grupos) {
    $titulo = New-Object System.Windows.Forms.Label
    $titulo.Text = $g.grupo
    $titulo.AutoSize = $true
    $titulo.Font = New-Object System.Drawing.Font('Segoe UI Semibold', 10)
    $titulo.ForeColor = $coral
    $titulo.Margin = New-Object System.Windows.Forms.Padding(3, 8, 3, 0)
    $raiz.Controls.Add($titulo)

    $linha = New-Object System.Windows.Forms.FlowLayoutPanel
    $linha.AutoSize = $true
    $linha.MaximumSize = New-Object System.Drawing.Size(560, 0)
    foreach ($item in $g.botoes) {
        $b = Novo-Botao $item.texto $item.comando
        if ($item.atalho -and (Registrar-Atalho $item.atalho $b)) {
            $b.Text = "$($item.texto)  [$($item.atalho)]"
            $tip.SetToolTip($b, "$($item.comando)   (tecla: $($item.atalho))")
        }
        $linha.Controls.Add($b)
    }
    $raiz.Controls.Add($linha)
}

# comando livre
$livre = New-Object System.Windows.Forms.FlowLayoutPanel
$livre.AutoSize = $true
$livre.Margin = New-Object System.Windows.Forms.Padding(0, 10, 0, 0)
$caixa = New-Object System.Windows.Forms.TextBox
$caixa.Width = 300
$caixa.Text = '!'
$btnLivre = New-Object System.Windows.Forms.Button
$btnLivre.Text = 'Enviar'
$btnLivre.AutoSize = $true
$btnLivre.FlatStyle = 'Flat'
$btnLivre.BackColor = $coral
$btnLivre.ForeColor = [System.Drawing.Color]::White
[void]$botoes.Add($btnLivre)
$btnLivre.Add_Click({ if ($caixa.Text.Trim().Length -gt 1) { Enviar-Comando $caixa.Text.Trim() } })
$caixa.Add_KeyDown({ if ($_.KeyCode -eq 'Enter' -and $caixa.Text.Trim().Length -gt 1) { $_.SuppressKeyPress = $true; Enviar-Comando $caixa.Text.Trim() } })
$livre.Controls.AddRange(@($caixa, $btnLivre))
$raiz.Controls.Add($livre)

# opções
$opcoes = New-Object System.Windows.Forms.FlowLayoutPanel
$opcoes.AutoSize = $true
$chkEnviar = New-Object System.Windows.Forms.CheckBox
$chkEnviar.Text = 'Enviar com Enter'
$chkEnviar.Checked = $true
$chkEnviar.AutoSize = $true
$chkTopo = New-Object System.Windows.Forms.CheckBox
$chkTopo.Text = 'Sempre no topo'
$chkTopo.Checked = $true
$chkTopo.AutoSize = $true
$chkTopo.Add_CheckedChanged({ $form.TopMost = $chkTopo.Checked })
$opcoes.Controls.AddRange(@($chkEnviar, $chkTopo))
$raiz.Controls.Add($opcoes)
$raiz.Controls.Add($status)

if ($atalhosFalhos.Count -gt 0) {
    $status.ForeColor = $coral
    $status.Text = 'Atalho em uso por outro programa: ' + ($atalhosFalhos -join ', ')
}

[void]$form.ShowDialog()
$hk.Liberar()
