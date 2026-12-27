---
title: "附录 B 记号索引"
---

<a id="pdf-705"></a><a id="p-690"></a>

<a id="sec-app-b"></a>

# 附录 B 记号索引

## 常用字母约定

在下列公式中，未作说明的字母具有如下含义。

| 字母 | 含义 |
| ---: | :--- |
| $j,k$ | 整数值算术表达式 |
| $m,n$ | 非负整数值算术表达式 |
| $p,q$ | 二进制值算术表达式（0 或 1）|
| $x,y$ | 实数值算术表达式 |
| $z$ | 复数值算术表达式 |
| $f$ | 整数值、实数值或复数值函数 |
| $G,H$ | 图 |
| $S,T$ | 集合或多重集 |
| $\mathcal F,\mathcal G$ | 集合族 |
| $u,v$ | 图的顶点 |
| $\alpha,\beta$ | 符号串 |

定义位置是当前卷中的页码或其他各卷中的小节号。许多其他的符号，如 $n$ 个顶点上的完全图 $K_n$，出现在本书末尾的主索引中。

## 形式符号索引

<a id="tab-app-b"></a>

<div class="taocp-sticky-table">

| 形式符号 | 含义 | 定义位置 |
| --- | --- | --- |
| $V\leftarrow E$ | 将表达式 $E$ 的值赋给变量 $V$ | §1.1 |
| $U\leftrightarrow V$ | 交换变量 $U$ 和 $V$ 的值 | §1.1 |
| $A_n$ 或 $A[n]$ | 线性数组 $A$ 的第 $n$ 个元素 | §1.1 |
| $A_{mn}$ 或 $A[m,n]$ | 矩形数组 $A$ 的第 $m$ 行第 $n$ 列元素 | §1.1 |
| $(R\mathbin? a:b)$ | 条件表达式。如果 $R$ 为真，表示 $a$。如果 $R$ 为假，表示 $b$ | <a href="./sec-7-1-1.html#p-78">78</a> |
| $[R]$ | 关系 $R$ 的特征函数。$(R\mathbin?1:0)$ | §1.2.3 |
| $\delta_{jk}$ | 克罗内克 $\delta$。$[j=k]$ | §1.2.3 |
| $[z^n]f(z)$ | 幂级数 $f(z)$ 中 $z^n$ 的系数 | §1.2.9 |
| $z_1+z_2+\cdots+z_n$ | $n$ 个数的和，即使 $n$ 为 0 或 1 | §1.2.3 |
| $a_1a_2\ldots a_n$ | $n$ 个元素的积、串或向量 |  |
| $(x_1,\ldots,x_n)$ | $n$ 个元素的向量 |  |
| $\langle x_1x_2\ldots x_{2k-1}\rangle$ | 中位数，即排序后的中间值 | <a href="./sec-7-1-1.html#p-60">60</a> |
| $\sum_{R(k)} f(k)$ | 使关系 $R(k)$ 为真的所有 $f(k)$ 之和 | §1.2.3 |
| $\displaystyle\prod_{R(k)} f(k)$ | 使关系 $R(k)$ 为真的所有 $f(k)$ 之积 | §1.2.3 |
| $\displaystyle\min_{R(k)} f(k)$ | 使关系 $R(k)$ 为真的所有 $f(k)$ 之最小值 | §1.2.3 |
| $\displaystyle\max_{R(k)} f(k)$ | 使关系 $R(k)$ 为真的所有 $f(k)$ 之最大值 | §1.2.3 |
| $\displaystyle\bigcup_{R(k)} S(k)$ | 使关系 $R(k)$ 为真的所有 $S(k)$ 之并集 |  |
| $\sum_{k=a}^b f(k)$ | $\sum_{a\le k\le b}f(k)$ 的简写 | §1.2.3 |
| $\{a\mid R(a)\}$ | 使关系 $R(a)$ 为真的所有 $a$ 的集合 |  |
| $\sum\{f(k)\mid R(k)\}$ | $\sum_{R(k)} f(k)$ 的另一种写法 |  |
| $\{a_1,a_2,\ldots,a_n\}$ | 集合或多重集 $\{a_k\mid1\le k\le n\}$ |  |
| <a id="pdf-706"></a><a id="p-691"></a>$[x..y]$ | 闭区间。$\{a\mid x\le a\le y\}$ | §1.2.2 |
| $(x..y)$ | 开区间。$\{a\mid x\lt a\lt y\}$ | §1.2.2 |
| $[x..y)$ | 半开区间。$\{a\mid x\le a\lt y\}$ | §1.2.2 |
| $(x..y]$ | 半闭区间。$\{a\mid x\lt a\le y\}$ | §1.2.2 |
| $\lvert S\rvert$ | 基数。集合 $S$ 的元素个数 |  |
| $\lvert f\rvert$ | 解的个数（当 $f$ 为布尔函数时）。$\sum_x f(x)$ | <a href="./sec-7-1-4.html#p-172">172</a> |
| $\lvert x\rvert$ | $x$ 的绝对值。$(x\ge0\mathbin?x:-x)$ |  |
| $\lvert z\rvert$ | $z$ 的绝对值。$\sqrt{z\bar z}$ | §1.2.2 |
| $\lvert\alpha\rvert$ | $\alpha$ 的长度。如果 $\alpha=a_1a_2\ldots a_m$，则为 $m$ |  |
| $\lfloor x\rfloor$ | $x$ 的下整，最大整数函数。$\max_{k\le x}k$ | §1.2.4 |
| $\lceil x\rceil$ | $x$ 的上整，最小整数函数。$\min_{k\ge x}k$ | §1.2.4 |
| $x\bmod y$ | 模函数。$(y=0\mathbin?x:x-y\lfloor x/y\rfloor)$ | §1.2.4 |
| $\{x\}$ | 小数部分（用于蕴涵实数值而非集合的范畴）。$x\bmod 1$ | §1.2.11.2 |
| $x\equiv x'\pmod y$ | 同余关系。$x\bmod y=x'\bmod y$ | §1.2.4 |
| $j\mathbin{\backslash}k$ | $j$ 整除 $k$。$k\bmod j=0$ 且 $j>0$ | §1.2.4 |
| $S\setminus T$ | 集合差。$\{s\mid s\in S\text{ 且 }s\notin T\}$ |  |
| $S\setminus t$ | $S\setminus\{t\}$ 的简写 |  |
| $G\setminus U$ | 删除集合 $U$ 中的顶点后的 $G$ | <a href="./sec-7.html#p-10">10</a> |
| $G\setminus v$ | 删除顶点 $v$ 后的 $G$ | <a href="./sec-7.html#p-10">10</a> |
| $G\setminus e$ | 删除边 $e$ 后的 $G$ | <a href="./sec-7.html#p-10">10</a> |
| $G/e$ | 边 $e$ 收缩为一个点后的 $G$ | <a href="./sec-7-2-1-6.html#p-384">384</a> |
| $S\cup t$ | $S\cup\{t\}$ 的简写 |  |
| $S\uplus T$ | 多重集的和。例如 $\{a,b\}\uplus\{a,c\}=\{a,a,b,c\}$ | §4.6.3 |
| $\gcd(j,k)$ | 最大公因数。$(j=k=0\mathbin?0:\max_{d\mid j,\,d\mid k}d)$ | §1.1 |
| $j\perp k$ | $j$ 与 $k$ 互素。$\gcd(j,k)=1$ | §1.2.4 |
| $A^{\mathsf T}$ | 矩形数组 $A$ 的转置。$A^{\mathsf T}[j,k]=A[k,j]$ |  |
| $\alpha^{\mathsf R}$ | 串 $\alpha$ 的左右反转 |  |
| $\alpha^{\mathsf T}$ | 分划 $\alpha$ 的共轭 | <a href="./sec-7-2-1-4.html#p-327">327</a> |
| $x^y$ | $x$ 的 $y$ 次方（当 $x>0$ 时）。$e^{y\ln x}$ | §1.2.2 |
| $x^k$ | $x$ 的 $k$ 次方。$\displaystyle\left(k\ge0\mathbin?\prod_{j=0}^{k-1}x:1/x^{-k}\right)$ | §1.2.2 |
| $x^-$ | $x$ 的逆（或倒数）。$x^{-1}$ | §1.3.3 |
| $x^{\overline k}$ | $x$ 的 $k$ 次升幂。$\Gamma(x+k)/\Gamma(x)=\displaystyle\left(k\ge0\mathbin?\prod_{j=0}^{k-1}(x+j):1/(x+k)^{\overline{-k}}\right)$ | §1.2.5 |
| $x^{\underline k}$ | $x$ 的 $k$ 次降幂。$x!/(x-k)!=\displaystyle\left(k\ge0\mathbin?\prod_{j=0}^{k-1}(x-j):1/(x-k)^{\underline{-k}}\right)$ | §1.2.5 |
| $n!$ | $n$ 的阶乘。$\Gamma(n+1)=n^{\underline n}$ | §1.2.5 |
| $C_{x}^{k}$ | 二项式系数。$(k\lt 0\mathbin?0:x^{\underline k}/k!)$ | §1.2.6 |
| $C_{n}^{n_1,\ldots,n_m}$ | 多项式系数（当 $n=n_1+\cdots+n_m$ 时）。| §1.2.6 |
| $\left[\begin{smallmatrix}n\\m\end{smallmatrix}\right]$ | 斯特林循环数。$\sum_{0\lt k_1\lt \cdots\lt k_{n-m}\lt n}k_1\ldots k_{n-m}$ | §1.2.6 |
| $\left\{\begin{smallmatrix}n\\m\end{smallmatrix}\right\}$ | 斯特林集合划分数。$\sum_{1\le k_1\le\cdots\le k_{n-m}\le m}k_1\ldots k_{n-m}$ | §1.2.6 |
| <a id="pdf-707"></a><a id="p-692"></a>$\left\langle\begin{smallmatrix}n\\m\end{smallmatrix}\right\rangle$ | 欧拉数。$\sum_{k=0}^m(-1)^kC_{n+1}^{k}(m+1-k)^n$ | §5.1.3 |
| $\left\vert\begin{smallmatrix}n\\m\end{smallmatrix}\right\vert$ | $n$ 的恰好有 $m$ 个部分的分划数。$\sum_{1\le k_1\le\cdots\le k_m}[k_1+\cdots+k_m=n]$ | <a href="./sec-7-2-1-4.html#p-331">331</a> |
| $(\ldots a_1a_0.a_{-1}\ldots)_b$ | 基数为 $b$ 的位置表示。$\sum_k a_kb^k$ | §4.1 |
| $\Re z$ | $z$ 的实部 | §1.2.2 |
| $\Im z$ | $z$ 的虚部 | §1.2.2 |
| $\bar z$ | 复共轭。$\Re z-i\Im z$ | §1.2.2 |
| $\neg p$ 或 $\mathord{\sim}p$ 或 $\bar p$ | 补。$1-p$ | <a href="./sec-7-1-1.html#p-40">40</a> |
| $\mathord{\sim}x$ 或 $\bar x$ | 按位补 | <a href="./sec-7-1-3.html#p-110">110</a> |
| $p\land q$ | 布尔合取（与）。$pq$ | <a href="./sec-7-1-1.html#p-40">40</a> |
| $x\land y$ | 最小值。$\min\{x,y\}$ | <a href="./sec-7-1-1.html#p-51">51</a> |
| $x\mathbin{\&}y$ | 按位 AND | <a href="./sec-7-1-2.html#p-109">109</a> |
| $p\lor q$ | 布尔析取（或）。$\overline{\bar p\bar q}$ | <a href="./sec-7-1-1.html#p-40">40</a> |
| $x\lor y$ | 最大值。$\max\{x,y\}$ | <a href="./sec-7-1-1.html#p-51">51</a> |
| $x\mid y$ | 按位 OR | <a href="./sec-7-1-2.html#p-109">109</a> |
| $p\oplus q$ | 布尔互斥析取（异或）。$(p+q)\bmod2$ | <a href="./sec-7-1-1.html#p-40">40</a> |
| $x\oplus y$ | 按位 XOR | <a href="./sec-7-1-3.html#p-110">110</a> |
| $x\mathbin{\dot-}y$ | 饱和减法，$x$ 点减 $y$。$\max\{0,x-y\}$ | §1.3.1′ |
| $x\ll k$ | 按位左移。$\lfloor2^kx\rfloor$ | <a href="./sec-7-1-3.html#p-111">111</a> |
| $x\gg k$ | 按位右移。$x\ll(-k)$ | <a href="./sec-7-1-3.html#p-111">111</a> |
| $x\ddagger y$ | 用于交错二进制位的“拉链函数”，$x$ 拉链 $y$ | <a href="./sec-7-1-3.html#p-122">122</a> |
| $\log_bx$ | $x$ 的以 $b$ 为底的对数（$x>0,b>0$ 且 $b\ne1$）。使得 $x=b^y$ 的 $y$ | §1.2.2 |
| $\ln x$ | 自然对数。$\log_e x$ | §1.2.2 |
| $\lg x$ | 以 2 为底的对数。$\log_2 x$ | §1.2.2 |
| $\lambda n$ | 以 2 为底的对数尺度（当 $n>0$ 时）。$\lfloor\lg n\rfloor$ | <a href="./sec-7-1-3.html#p-117">117</a> |
| $\exp x$ | $x$ 的指数。$e^x=\sum_{k=0}^{\infty}x^k/k!$ | §1.2.9 |
| $\rho n$ | 直尺函数（当 $n>0$ 时）。$\max_{2^m\mathbin{\backslash}n}m$ | <a href="./sec-7-1-3.html#p-116">116</a> |
| $\nu n$ | 位叠加和（当 $n\ge0$ 时）。$\sum_{k\ge0}((n\gg k)\mathbin{\&}1)$ | <a href="./sec-7-1-3.html#p-118">118</a> |
| $\langle X_n\rangle$ | 无穷序列 $X_0,X_1,X_2,\ldots$，字母 $n$ 是记号的一部分 | §1.2.9 |
| $f'(x)$ | $f$ 在 $x$ 处的导数 | §1.2.9 |
| $f''(x)$ | $f$ 在 $x$ 处的二阶导数 | §1.2.10 |
| $H_n^{(x)}$ | $x$ 阶调和数。$\sum_{k=1}^n1/k^x$ | §1.2.7 |
| $H_n$ | 调和数。$H_n^{(1)}$ | §1.2.7 |
| $F_n$ | 斐波那契数。$(n\le1\mathbin?n:F_{n-1}+F_{n-2})$ | §1.2.8 |
| $B_n$ | 伯努利数。$n![z^n]z/(e^z-1)$ | §1.2.11.2 |
| $\det(A)$ | 方阵 $A$ 的行列式 | §1.2.3 |
| $\operatorname{sign}(x)$ | $x$ 的符号。$[x>0]-[x\lt 0]$ |  |
| <a id="pdf-708"></a><a id="p-693"></a>$\zeta(x)$ | $\zeta$ 函数。$\lim_{n\to\infty}H_n^{(x)}$，当 $x>1$ 时 | §1.2.7 |
| $\Gamma(x)$ | $\Gamma$ 函数。$(x-1)!=\gamma(x,\infty)$ | §1.2.5 |
| $\gamma(x,y)$ | 不完全 $\Gamma$ 函数。$\int_0^y e^{-t}t^{x-1}\,dt$ | §1.2.11.3 |
| $\gamma$ | 欧拉常数。$-\Gamma'(1)=\lim_{n\to\infty}(H_n-\ln n)$ | §1.2.7 |
| $e$ | 自然对数的底。$\sum_{n\ge0}1/n!$ | §1.2.2 |
| $\pi$ | 圆周率。$4\sum_{n\ge0}(-1)^n/(2n+1)$ | §1.2.2 |
| $\infty$ | 无穷大，大于任何数 |  |
| $\Lambda$ | 空链（不指向地址的指针）| §2.1 |
| $\emptyset$ | 空集（没有元素的集合）|  |
| $\epsilon$ | 空串（长度为 0 的串）|  |
| $\epsilon$ | 单位族。$\{\emptyset\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\phi$ | 黄金分割比。$(1+\sqrt5)/2$ | §1.2.8 |
| $\varphi(n)$ | 欧拉 $\varphi$ 函数。$\sum_{k=0}^{n-1}[k\perp n]$ | §1.2.4 |
| $x\approx y$ | $x$ 近似等于 $y$ | §1.2.5 |
| $G\cong H$ | $G$ 同构于 $H$ | <a href="./sec-7.html#p-10">10</a> |
| $O(f(n))$ | 当变量 $n\to\infty$，$f(n)$ 的大 $O$ | §1.2.11.1 |
| $O(f(z))$ | 当变量 $z\to0$，$f(z)$ 的大 $O$ | §1.2.11.1 |
| $\Omega(f(n))$ | 当变量 $n\to\infty$，$f(n)$ 的大 $\Omega$ | §1.2.11.1 |
| $\Theta(f(n))$ | 当变量 $n\to\infty$，$f(n)$ 的大 $\Theta$ | §1.2.11.1 |
| $\bar G$ | 图 $G$ 的补图（或一致超图的补图）| <a href="./sec-7.html#p-20">20</a> |
| $G\mid U$ | 受限于集合 $U$ 的顶点的图 $G$ | <a href="./sec-7.html#p-10">10</a> |
| $u\mathbin{-}v$ | $u$ 邻接于 $v$ | <a href="./sec-7.html#p-10">10</a> |
| $u\mathbin{\not-}v$ | $u$ 不邻接于 $v$ | <a href="./sec-7.html#p-10">10</a> |
| $u\to v$ | 有一条从 $u$ 到 $v$ 的有向边 | <a href="./sec-7.html#p-14">14</a> |
| $u\to^* v$ | 传递闭包。从 $u$ 可以到达 $v$ | <a href="./sec-7-1-3.html#p-132">132</a> |
| $d(u,v)$ | 从 $u$ 到 $v$ 的距离 | <a href="./sec-7.html#p-12">12</a> |
| $G\cup H$ | $G$ 和 $H$ 的并图 | <a href="./sec-7.html#p-21">21</a> |
| $G\oplus H$ | $G$ 和 $H$ 的直和（并置）| <a href="./sec-7.html#p-21">21</a> |
| $G\mathbin{-}H$ | $G$ 和 $H$ 的联合 | <a href="./sec-7.html#p-21">21</a> |
| $G\to H$ | $G$ 和 $H$ 的有向联合 | <a href="./sec-7.html#p-21">21</a> |
| $G\mathbin{\square}H$ | $G$ 和 $H$ 的笛卡儿积 | <a href="./sec-7.html#p-21">21</a> |
| $G\otimes H$ | $G$ 和 $H$ 的直积（并合）| <a href="./sec-7.html#p-22">22</a> |
| $G\boxtimes H$ | $G$ 和 $H$ 的强积 | <a href="./sec-7.html#p-22">22</a> |
| $G\mathbin{\triangle}H$ | $G$ 和 $H$ 的奇积 | <a href="./sec-7.html#p-22">22</a> |
| $G\circ H$ | $G$ 和 $H$ 的字典积（合成）| <a href="./sec-7.html#p-22">22</a> |
| $e_j$ | 基本族。$\{\{j\}\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\wp$ | 全域族。给定领域的全部子集 | <a href="./sec-7-1-4.html#p-229">229</a> |
| $\mathcal F\cup\mathcal G$ | 族的并。$\{S\mid S\in\mathcal F\text{ 或 }S\in\mathcal G\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\cap\mathcal G$ | 族的交。$\{S\mid S\in\mathcal F\text{ 且 }S\in\mathcal G\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\setminus\mathcal G$ | 族的差。$\{S\mid S\in\mathcal F\text{ 且 }S\notin\mathcal G\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| <a id="pdf-709"></a><a id="p-694"></a>$\mathcal F\oplus\mathcal G$ | 族的对称差。$(\mathcal F\setminus\mathcal G)\cup(\mathcal G\setminus\mathcal F)$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\sqcup\mathcal G$ | 族的联合。$\{S\cup T\mid S\in\mathcal F,\,T\in\mathcal G\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\sqcap\mathcal G$ | 族的交叉。$\{S\cap T\mid S\in\mathcal F,\,T\in\mathcal G\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\boxplus\mathcal G$ | 族的异或。$\{S\oplus T\mid S\in\mathcal F,\,T\in\mathcal G\}$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F/\mathcal G$ | 族的商（余子式）| <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\bmod\mathcal G$ | 族的余数。$\mathcal F\setminus(\mathcal G\sqcup(\mathcal F/\mathcal G))$ | <a href="./sec-7-1-4.html#p-227">227</a> |
| $\mathcal F\mathbin{\S}k$ | 族的对称化，如果 $\mathcal F=e_{j_1}\cup e_{j_2}\cup\cdots\cup e_{j_n}$ | <a href="./sec-7-1-4.html#p-228">228</a> |
| $\mathcal F^\uparrow$ | $\mathcal F$ 的极大元素集。$\{S\in\mathcal F\mid T\in\mathcal F\text{ 且 }S\subseteq T\text{ 蕴涵 }S=T\}$ | <a href="./sec-7-1-4.html#p-230">230</a> |
| $\mathcal F^\downarrow$ | $\mathcal F$ 的极小元素集。$\{S\in\mathcal F\mid T\in\mathcal F\text{ 且 }S\supseteq T\text{ 蕴涵 }S=T\}$ | <a href="./sec-7-1-4.html#p-230">230</a> |
| $\mathcal F\nearrow\mathcal G$ | 非子集。$\{S\in\mathcal F\mid T\in\mathcal G\text{ 蕴涵 }S\nsubseteq T\}$ | <a href="./sec-7-1-4.html#p-230">230</a> |
| $\mathcal F\searrow\mathcal G$ | 非超集。$\{S\in\mathcal F\mid T\in\mathcal G\text{ 蕴涵 }S\nsupseteq T\}$ | <a href="./sec-7-1-4.html#p-230">230</a> |
| $\mathcal F\swarrow\mathcal G$ | 子集。$\{S\in\mathcal F\mid T\in\mathcal G\text{ 蕴涵 }S\subseteq T\}=\mathcal F\setminus(\mathcal F\nearrow\mathcal G)$ | <a href="./answers/7-1-4.html#p-560">560</a> |
| $\mathcal F\nwarrow\mathcal G$ | 超集。$\{S\in\mathcal F\mid T\in\mathcal G\text{ 蕴涵 }S\supseteq T\}=\mathcal F\setminus(\mathcal F\searrow\mathcal G)$ | <a href="./answers/7-1-4.html#p-560">560</a> |
| $X\cdot Y$ | 向量 $X=x_1x_2\ldots x_n$ 和 $Y=y_1y_2\ldots y_n$ 的点积。$x_1y_1+x_2y_2+\cdots+x_ny_n$ | <a href="./sec-7.html#p-9">9</a> |
| $X\subseteq Y$ | 向量 $X=x_1x_2\ldots x_n$ 和 $Y=y_1y_2\ldots y_n$ 的包含。对 $1\le k\le n$ 都有 $x_k\le y_k$ | <a href="./sec-7-1-3.html#p-110">110</a> |
| $\alpha\diamond\beta$ | 真值表的合并 | <a href="./sec-7-1-4.html#p-181">181</a> |
| $\alpha(G)$ | $G$ 的独立数 | <a href="./sec-7.html#p-28">28</a> |
| $\gamma(G)$ | $G$ 的控制数 | <a href="./answers/7-1-4.html#p-563">563</a> |
| $\kappa(G)$ | $G$ 的顶点连通度 | §7.4.1 |
| $\lambda(G)$ | $G$ 的边连通度 | §7.4.1 |
| $\nu(G)$ | $G$ 的匹配数 | §7.5.5 |
| $\chi(G)$ | $G$ 的色数 | <a href="./sec-7.html#p-28">28</a> |
| $\omega(G)$ | $G$ 的团数 | <a href="./sec-7.html#p-28">28</a> |
| $c(G)$ | $G$ 的生成树的数量 | <a href="./sec-7-2-1-6.html#p-401">401</a> |
| ∎ | 算法、程序、证明的结束标志 | §1.1 |

</div>

> 于是为了避免单调乏味地重复“是等于”这几个字，就像我在工作中经常做的那样，我用了一对平行线，或等长的双直线，也就是 $\xlongequal{\phantom{xx}}$，因为再没有其他两样东西可能是相等的。
>
> ——罗伯特·雷科德，*The Whetstone of Witte*[^v4a-p694-1] (1557)

> 勒让德教授在他的著作（以后我们将经常引用）中，对同余简单地采用了与相等一样的符号。为了避免混淆，我没有仿效他，而是做了区分。
>
> ——高斯，《算术探索》(1801)

> 有人告诉我，我放在书中的每一个方程都会使本书的销售量减半。
>
> ——霍金，《时间简史》(1987)

[^v4a-p694-1]: 这是最早用英文出版的一本代数书。作者是 16 世纪英国的一位博学者，曾取得牛津大学数学和剑桥大学医学学位，是最早牛津大学万灵学院院士（这所最高傲的学院只设院士不收学生），担任过两位国王的私人医生。他在数学上的贡献是首次提出用“=”表示相等。——译者注
