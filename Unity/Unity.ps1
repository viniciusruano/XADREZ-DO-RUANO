param([ValidateSet("Test","Build","Prepare","Open","Web")][string]$Mode="Open")
$ErrorActionPreference="Stop"
$editor=Join-Path $env:ProgramFiles "Unity\Hub\Editor\6000.7.1f1\Editor\Unity.exe"
if(!(Test-Path $editor)){throw "Unity 6000.7.1f1 ausente"}
if($Mode -eq "Open"){Start-Process $editor -ArgumentList "-projectPath `"$PSScriptRoot`" -openfile `"$PSScriptRoot\Assets\Partida.unity`"";exit}
New-Item -ItemType Directory -Force "$PSScriptRoot\Builds"|Out-Null
$target=if($Mode -eq "Web"){"-buildTarget WebGL"}else{"-buildTarget Win64"}
$p=Start-Process $editor -ArgumentList "-batchmode -quit $target -projectPath `"$PSScriptRoot`" -executeMethod Production.$Mode -logFile `"$PSScriptRoot\Builds\$Mode.log`"" -WindowStyle Hidden -PassThru -Wait
exit $p.ExitCode
