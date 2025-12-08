# Auto-push script for Windows PowerShell.
# 주기적으로 변경사항이 있는지 확인 후 자동으로 add/commit/push 합니다.
# 사용: powershell -ExecutionPolicy Bypass -File scripts/auto-push.ps1 -Branch master -IntervalSec 60

Param(
  [string]$Branch = "master",
  [int]$IntervalSec = 60
)

function Write-Info($msg) {
  $ts = Get-Date -Format "HH:mm:ss"
  Write-Host "[$ts] $msg"
}

Write-Info "Auto push watcher 시작 (branch=$Branch, interval=${IntervalSec}s). 중지하려면 Ctrl+C."

while ($true) {
  try {
    $status = git status --porcelain
    if ($status) {
      Write-Info "변경 감지 → add/commit/push 실행"
      git add -A
      $msg = "chore: auto-sync $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
      git commit -m $msg
      git push origin $Branch
      Write-Info "푸시 완료"
    }
  } catch {
    Write-Info "오류 발생: $($_.Exception.Message)"
  }
  Start-Sleep -Seconds $IntervalSec
}
