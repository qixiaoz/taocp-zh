---
title: "MIX 指令参考表"
---

<a id="pdf-615"></a><a id="pdf-616"></a>

<a id="sec-mix-reference"></a>

# MIX 指令参考表

## MIX 字符代码表

字符代码：

<div class="taocp-sticky-table">

| 代码 | 字符 | 代码 | 字符 | 代码 | 字符 | 代码 | 字符 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 00 | $\sqcup$ | 14 | `M` | 28 | `Y` | 42 | `(` |
| 01 | `A` | 15 | `N` | 29 | `Z` | 43 | `)` |
| 02 | `B` | 16 | `O` | 30 | `0` | 44 | `+` |
| 03 | `C` | 17 | `P` | 31 | `1` | 45 | `-` |
| 04 | `D` | 18 | `Q` | 32 | `2` | 46 | `*` |
| 05 | `E` | 19 | `R` | 33 | `3` | 47 | `/` |
| 06 | `F` | 20 | `Σ` | 34 | `4` | 48 | `=` |
| 07 | `G` | 21 | `Π` | 35 | `5` | 49 | `$` |
| 08 | `H` | 22 | `S` | 36 | `6` | 50 | `<` |
| 09 | `I` | 23 | `T` | 37 | `7` | 51 | `>` |
| 10 | `Δ` | 24 | `U` | 38 | `8` | 52 | `@` |
| 11 | `J` | 25 | `V` | 39 | `9` | 53 | `;` |
| 12 | `K` | 26 | `W` | 40 | `.` | 54 | `:` |
| 13 | `L` | 27 | `X` | 41 | `,` | 55 | `'` |

</div>

## MIX 操作码一览表

<div class="taocp-sticky-table">

| $C$ | $t$ | 描述 | OP(F) |
| --- | --- | --- | --- |
| 00 | $1$ | 无操作 | `NOP(0)` |
| 01 | $2$ | $\mathrm{rA}\leftarrow \mathrm{rA}+V$ | `ADD(0:5)`<br>`FADD(6)` |
| 02 | $2$ | $\mathrm{rA}\leftarrow \mathrm{rA}-V$ | `SUB(0:5)`<br>`FSUB(6)` |
| 03 | $10$ | $\mathrm{rAX}\leftarrow \mathrm{rA}\times V$ | `MUL(0:5)`<br>`FMUL(6)` |
| 04 | $12$ | $\mathrm{rA}\leftarrow \mathrm{rAX}/V$；$\mathrm{rX}\leftarrow\text{余数}$ | `DIV(0:5)`<br>`FDIV(6)` |
| 05 | $10$ | 特殊 | `NUM(0)`<br>`CHAR(1)`<br>`HLT(2)` |
| 06 | $2$ | 移位 $M$ 字节 | `SLA(0)`<br>`SRA(1)`<br>`SLAX(2)`<br>`SRAX(3)`<br>`SLC(4)`<br>`SRC(5)` |
| 07 | $1+2F$ | 从 $M$ 到 $\mathrm{rI1}$ 移动 $F$ 字 | `MOVE(1)` |
| 08 | $2$ | $\mathrm{rA}\leftarrow V$ | `LDA(0:5)` |
| 09 | $2$ | $\mathrm{rI1}\leftarrow V$ | `LD1(0:5)` |
| 10 | $2$ | $\mathrm{rI2}\leftarrow V$ | `LD2(0:5)` |
| 11 | $2$ | $\mathrm{rI3}\leftarrow V$ | `LD3(0:5)` |
| 12 | $2$ | $\mathrm{rI4}\leftarrow V$ | `LD4(0:5)` |
| 13 | $2$ | $\mathrm{rI5}\leftarrow V$ | `LD5(0:5)` |
| 14 | $2$ | $\mathrm{rI6}\leftarrow V$ | `LD6(0:5)` |
| 15 | $2$ | $\mathrm{rX}\leftarrow V$ | `LDX(0:5)` |
| 16 | $2$ | $\mathrm{rA}\leftarrow -V$ | `LDAN(0:5)` |
| 17 | $2$ | $\mathrm{rI1}\leftarrow -V$ | `LD1N(0:5)` |
| 18 | $2$ | $\mathrm{rI2}\leftarrow -V$ | `LD2N(0:5)` |
| 19 | $2$ | $\mathrm{rI3}\leftarrow -V$ | `LD3N(0:5)` |
| 20 | $2$ | $\mathrm{rI4}\leftarrow -V$ | `LD4N(0:5)` |
| 21 | $2$ | $\mathrm{rI5}\leftarrow -V$ | `LD5N(0:5)` |
| 22 | $2$ | $\mathrm{rI6}\leftarrow -V$ | `LD6N(0:5)` |
| 23 | $2$ | $\mathrm{rX}\leftarrow -V$ | `LDXN(0:5)` |
| 24 | $2$ | $M(F)\leftarrow \mathrm{rA}$ | `STA(0:5)` |
| 25 | $2$ | $M(F)\leftarrow \mathrm{rI1}$ | `ST1(0:5)` |
| 26 | $2$ | $M(F)\leftarrow \mathrm{rI2}$ | `ST2(0:5)` |
| 27 | $2$ | $M(F)\leftarrow \mathrm{rI3}$ | `ST3(0:5)` |
| 28 | $2$ | $M(F)\leftarrow \mathrm{rI4}$ | `ST4(0:5)` |
| 29 | $2$ | $M(F)\leftarrow \mathrm{rI5}$ | `ST5(0:5)` |
| 30 | $2$ | $M(F)\leftarrow \mathrm{rI6}$ | `ST6(0:5)` |
| 31 | $2$ | $M(F)\leftarrow \mathrm{rX}$ | `STX(0:5)` |
| 32 | $2$ | $M(F)\leftarrow \mathrm{rJ}$ | `STJ(0:2)` |
| 33 | $2$ | $M(F)\leftarrow 0$ | `STZ(0:5)` |
| 34 | $1$ | 设备 $F$ 忙吗？| `JBUS(0)` |
| 35 | $1+T$ | 控制，设备 $F$ | `IOC(0)` |
| 36 | $1+T$ | 输入，设备 $F$ | `IN(0)` |
| 37 | $1+T$ | 输出，设备 $F$ | `OUT(0)` |
| 38 | $1$ | 设备 $F$ 就绪？| `JRED(0)` |
| 39 | $1$ | 转移；还有下面的 `[*]` | `JMP(0)`<br>`JSJ(1)`<br>`JOV(2)`<br>`JNOV(3)` |
| 40 | $1$ | $\mathrm{rA}:0$，转移 | `JA[+]` |
| 41 | $1$ | $\mathrm{rI1}:0$，转移 | `J1[+]` |
| 42 | $1$ | $\mathrm{rI2}:0$，转移 | `J2[+]` |
| 43 | $1$ | $\mathrm{rI3}:0$，转移 | `J3[+]` |
| 44 | $1$ | $\mathrm{rI4}:0$，转移 | `J4[+]` |
| 45 | $1$ | $\mathrm{rI5}:0$，转移 | `J5[+]` |
| 46 | $1$ | $\mathrm{rI6}:0$，转移 | `J6[+]` |
| 47 | $1$ | $\mathrm{rX}:0$，转移 | `JX[+]` |
| 48 | $1$ | $\mathrm{rA}\leftarrow [\mathrm{rA}]?\pm M$ | `INCA(0)`<br>`DECA(1)`<br>`ENTA(2)`<br>`ENNA(3)` |
| 49 | $1$ | $\mathrm{rI1}\leftarrow [\mathrm{rI1}]?\pm M$ | `INC1(0)`<br>`DEC1(1)`<br>`ENT1(2)`<br>`ENN1(3)` |
| 50 | $1$ | $\mathrm{rI2}\leftarrow [\mathrm{rI2}]?\pm M$ | `INC2(0)`<br>`DEC2(1)`<br>`ENT2(2)`<br>`ENN2(3)` |
| 51 | $1$ | $\mathrm{rI3}\leftarrow [\mathrm{rI3}]?\pm M$ | `INC3(0)`<br>`DEC3(1)`<br>`ENT3(2)`<br>`ENN3(3)` |
| 52 | $1$ | $\mathrm{rI4}\leftarrow [\mathrm{rI4}]?\pm M$ | `INC4(0)`<br>`DEC4(1)`<br>`ENT4(2)`<br>`ENN4(3)` |
| 53 | $1$ | $\mathrm{rI5}\leftarrow [\mathrm{rI5}]?\pm M$ | `INC5(0)`<br>`DEC5(1)`<br>`ENT5(2)`<br>`ENN5(3)` |
| 54 | $1$ | $\mathrm{rI6}\leftarrow [\mathrm{rI6}]?\pm M$ | `INC6(0)`<br>`DEC6(1)`<br>`ENT6(2)`<br>`ENN6(3)` |
| 55 | $1$ | $\mathrm{rX}\leftarrow [\mathrm{rX}]?\pm M$ | `INCX(0)`<br>`DECX(1)`<br>`ENTX(2)`<br>`ENNX(3)` |
| 56 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rA}(F):V$ | `CMPA(0:5)`<br>`FCMP(6)` |
| 57 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rI1}(F):V$ | `CMP1(0:5)` |
| 58 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rI2}(F):V$ | `CMP2(0:5)` |
| 59 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rI3}(F):V$ | `CMP3(0:5)` |
| 60 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rI4}(F):V$ | `CMP4(0:5)` |
| 61 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rI5}(F):V$ | `CMP5(0:5)` |
| 62 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rI6}(F):V$ | `CMP6(0:5)` |
| 63 | $2$ | $\mathrm{CI}\leftarrow \mathrm{rX}(F):V$ | `CMPX(0:5)` |

</div>

## 指令格式与符号说明

上表从左到右依次列出操作码 $C$、执行时间 $t$、操作描述和 `OP(F)`。

$C$ = 操作码，指令的 $(5:5)$ 字段

$F$ = 操作码的变形，指令的 $(4:4)$ 字段

$M$ = 变址后的指令地址

$V=M(F)$ = 位置 $M$ 的字段 $F$ 的内容

`OP` = 操作的符号名

`(F)` = 标准 $F$ 设置

$t$ = 执行时间，$T$ = 互锁时间

$\mathrm{rA}$ = 寄存器 A

$\mathrm{rX}$ = 寄存器 X

$\mathrm{rAX}$ = 寄存器 A 和 X 视作一个

$\mathrm{rI}i$ = 变址寄存器 $i$，$1\le i\le6$

$\mathrm{rJ}$ = 寄存器 J

$\mathrm{CI}$ = 比较指示器

## 条件转移后缀对照表

| `[*]` |  | `[+]` |
|---|---|---|
| `JL(4)` | $<$ | `N(0)` |
| `JE(5)` | $=$ | `Z(1)` |
| `JG(6)` | $>$ | `P(2)` |
| `JGE(7)` | $\ge$ | `NN(3)` |
| `JNE(8)` | $\ne$ | `NZ(4)` |
| `JLE(9)` | $\le$ | `NP(5)` |



<a id="pdf-617"></a><a id="pdf-618"></a>
