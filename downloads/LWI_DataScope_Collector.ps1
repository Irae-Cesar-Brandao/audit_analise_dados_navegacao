param(
    [Parameter(Mandatory=$true)][string]$AuditDate,
    [Parameter(Mandatory=$true)][string]$StartDate,
    [Parameter(Mandatory=$true)][string]$StartTime,
    [Parameter(Mandatory=$true)][string]$EndDate,
    [Parameter(Mandatory=$true)][string]$EndTime,
    [string]$Operator = ""
)

$ErrorActionPreference = "Stop"

# LWI DataScope - Windows Collector
# Coleta apenas informacoes tecnicas locais do Windows.
# Nao acessa historico de navegadores, contas online ou conteudo de paginas.

function Get-SafeValue {
    param($Value)
    if ($null -eq $Value) { return "Nao disponivel" }
    return [string]$Value
}

try {
    $now = Get-Date
    $stamp = $now.ToString("yyyyMMdd_HHmmss")
    $outputDir = Join-Path $PSScriptRoot "Relatorios_DataScope"
    New-Item -ItemType Directory -Path $outputDir -Force | Out-Null

    # Informacoes da versao do Windows
    $os = Get-CimInstance Win32_OperatingSystem
    $computer = Get-CimInstance Win32_ComputerSystem
    $cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
    $ramGB = [math]::Round(($computer.TotalPhysicalMemory / 1GB), 2)

    # Unidades fixas locais. O script nao percorre arquivos pessoais.
    $drives = @(
        Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" |
        ForEach-Object {
            [pscustomobject]@{
                Unidade = $_.DeviceID
                SistemaArquivos = Get-SafeValue $_.FileSystem
                CapacidadeGB = [math]::Round(($_.Size / 1GB), 2)
                EspacoLivreGB = [math]::Round(($_.FreeSpace / 1GB), 2)
                EspacoOcupadoGB = [math]::Round((($_.Size - $_.FreeSpace) / 1GB), 2)
            }
        }
    )

    # Adaptadores de rede: nome, estado e velocidade; sem coletar IP ou trafego.
    $adapters = @(
        Get-NetAdapter -ErrorAction SilentlyContinue |
        Select-Object Name, InterfaceDescription, Status,
            @{Name="Velocidade";Expression={$_.LinkSpeed}}
    )

    $reportLines = @()
    $reportLines += "LWI DATASCOPE - RELATORIO TECNICO DO WINDOWS"
    $reportLines += "LWI Informatica"
    $reportLines += ""
    $reportLines += "DATA DA AUDITORIA: $AuditDate"
    $reportLines += "PERIODO INFORMADO: $StartDate $StartTime ate $EndDate $EndTime"
    $reportLines += "CAPTURA TECNICA REALIZADA EM: $($now.ToString('yyyy-MM-dd HH:mm:ss'))"
    $reportLines += "RESPONSAVEL: $(if ($Operator) {$Operator} else {'Nao informado'})"
    $reportLines += ""
    $reportLines += "SISTEMA OPERACIONAL"
    $reportLines += "Nome: $($os.Caption)"
    $reportLines += "Versao: $($os.Version)"
    $reportLines += "Build: $($os.BuildNumber)"
    $reportLines += "Arquitetura: $($os.OSArchitecture)"
    $reportLines += "Ultima inicializacao: $($os.LastBootUpTime)"
    $reportLines += ""
    $reportLines += "COMPUTADOR"
    $reportLines += "Nome do computador: $($computer.Name)"
    $reportLines += "Fabricante: $($computer.Manufacturer)"
    $reportLines += "Modelo: $($computer.Model)"
    $reportLines += "Processador: $(Get-SafeValue $cpu.Name)"
    $reportLines += "Nucleos: $(Get-SafeValue $cpu.NumberOfCores)"
    $reportLines += "Memoria RAM total (GB): $ramGB"
    $reportLines += ""
    $reportLines += "UNIDADES DE DISCO"
    foreach ($d in $drives) {
        $reportLines += "$($d.Unidade) | Capacidade: $($d.CapacidadeGB) GB | Ocupado: $($d.EspacoOcupadoGB) GB | Livre: $($d.EspacoLivreGB) GB | Sistema de arquivos: $($d.SistemaArquivos)"
    }
    $reportLines += ""
    $reportLines += "ADAPTADORES DE REDE"
    foreach ($a in $adapters) {
        $reportLines += "$($a.Name) | $($a.Status) | $($a.Velocidade) | $($a.InterfaceDescription)"
    }
    $reportLines += ""
    $reportLines += "LIMITACOES"
    $reportLines += "Este relatorio descreve configuracoes tecnicas locais do Windows."
    $reportLines += "Nao representa volume de navegacao, historico de sites, publicacoes visualizadas ou trafego medido."
    $reportLines += "Capacidade e espaco ocupado em disco nao devem ser inseridos como bytes de navegacao."
    $reportLines += ""
    $reportLines += "Desenvolvedor: Irae Cesar Brandao - LWI Informatica"
    $reportLines += "Ferramenta experimental e educativa."

    $txtPath = Join-Path $outputDir "Relatorio_Windows_$stamp.txt"
    $reportLines | Set-Content -Path $txtPath -Encoding UTF8

    # Backup JSON compativel com a estrutura de importacao do LWI DataScope.
    # totalBytes, quantidade de arquivos e pastas ficam vazios intencionalmente:
    # este coletor nao mede dados de navegacao.
    $categories = @(
        [pscustomobject]@{name="Negócios, mercado e inovação";pct=5},
        [pscustomobject]@{name="Notícias recompartilhadas";pct=14},
        [pscustomobject]@{name="Pessoais, viagens e lazer";pct=35},
        [pscustomobject]@{name="Notícias falsas";pct=6},
        [pscustomobject]@{name="Enquetes e pegadinhas";pct=4},
        [pscustomobject]@{name="Conteúdos sobre IA";pct=25},
        [pscustomobject]@{name="Outros, debates e não classificados";pct=11},
        [pscustomobject]@{name="Diagnóstico do Windows";pct=0}
    )

    $technicalSummary = ($reportLines -join "`n")
    $record = [pscustomobject]@{
        id = "windows_$stamp"
        data = $AuditDate
        categoria = "Diagnóstico do Windows"
        quantidade = $null
        bytes = $null
        tipo = "Relatório técnico do sistema"
        observacoes = $technicalSummary
    }

    $meta = [ordered]@{
        plataforma = "Windows 10/11"
        responsavel = $Operator
        data = $AuditDate
        periodo = "$StartDate $StartTime ate $EndDate $EndTime"
        inicio = "$StartDate`T$StartTime"
        fim = "$EndDate`T$EndTime"
        totalBytes = ""
        qtdArquivos = ""
        qtdPastas = ""
        metodo = "Coleta tecnica local do Windows em $($now.ToString('yyyy-MM-dd HH:mm:ss')). Consulte o relatorio TXT. Nao coleta historico ou volume de navegacao."
    }

    $backup = [ordered]@{
        meta = $meta
        categories = $categories
        records = @($record)
    }

    $jsonPath = Join-Path $outputDir "Backup_LWI_DataScope_$stamp.json"
    # Grava JSON em UTF-8 sem BOM para que JSON.parse() no navegador consiga importá-lo.
    $jsonText = $backup | ConvertTo-Json -Depth 8
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($jsonPath, $jsonText, $utf8NoBom)

    Write-Host ""
    Write-Host "Coleta concluida." -ForegroundColor Green
    Write-Host "Relatorio TXT: $txtPath"
    Write-Host "Backup JSON:   $jsonPath"
    Write-Host ""
    Write-Host "No LWI DataScope, use a opcao de importar backup JSON." -ForegroundColor Cyan
    Write-Host "O registro importado sera identificado como Diagnostico do Windows."
}
catch {
    Write-Host "Falha durante a coleta: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
